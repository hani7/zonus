from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Customer, RepairTicket, RepairStatusUpdate


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'email']


class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = '__all__'


class RepairStatusUpdateSerializer(serializers.ModelSerializer):
    updated_by = UserSerializer(read_only=True)
    new_status_display = serializers.SerializerMethodField()
    old_status_display = serializers.SerializerMethodField()

    class Meta:
        model = RepairStatusUpdate
        fields = ['id', 'old_status', 'old_status_display', 'new_status', 'new_status_display', 'comment', 'updated_by', 'timestamp']

    def get_new_status_display(self, obj):
        choices = dict(RepairTicket.STATUS_CHOICES)
        return choices.get(obj.new_status, obj.new_status)

    def get_old_status_display(self, obj):
        choices = dict(RepairTicket.STATUS_CHOICES)
        return choices.get(obj.old_status, obj.old_status)


class RepairTicketListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for list views"""
    customer_name = serializers.CharField(source='customer.name', read_only=True)
    customer_phone = serializers.CharField(source='customer.phone', read_only=True)
    technician_name = serializers.SerializerMethodField()
    status_display = serializers.CharField(read_only=True)
    device_type_label = serializers.CharField(source='device_type_display', read_only=True)

    class Meta:
        model = RepairTicket
        fields = [
            'id', 'ticket_number', 'customer_name', 'customer_phone',
            'device_type', 'device_type_label', 'device_model',
            'repair_type', 'status', 'status_display',
            'priority', 'cost_estimate', 'final_cost',
            'technician_name', 'created_at', 'updated_at',
        ]

    def get_technician_name(self, obj):
        if obj.technician:
            return obj.technician.get_full_name() or obj.technician.username
        return None


class RepairTicketDetailSerializer(serializers.ModelSerializer):
    """Full serializer with nested data"""
    customer = CustomerSerializer(read_only=True)
    customer_id = serializers.PrimaryKeyRelatedField(
        queryset=Customer.objects.all(), source='customer', write_only=True, required=False
    )
    technician = UserSerializer(read_only=True)
    technician_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(), source='technician', write_only=True, required=False, allow_null=True
    )
    status_updates = RepairStatusUpdateSerializer(many=True, read_only=True)
    status_display = serializers.CharField(read_only=True)
    device_type_label = serializers.CharField(source='device_type_display', read_only=True)

    class Meta:
        model = RepairTicket
        fields = [
            'id', 'ticket_number',
            'customer', 'customer_id',
            'device_type', 'device_type_label', 'device_model', 'serial_number',
            'problem_desc', 'diagnosis', 'repair_type',
            'status', 'status_display', 'priority',
            'cost_estimate', 'final_cost',
            'technician', 'technician_id',
            'notes', 'status_updates',
            'created_at', 'updated_at', 'delivered_at',
        ]


class TicketCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating a ticket with inline customer creation"""
    customer_name = serializers.CharField(write_only=True)
    customer_phone = serializers.CharField(write_only=True)
    customer_email = serializers.EmailField(write_only=True, required=False, allow_blank=True)
    ticket_number = serializers.CharField(read_only=True)

    class Meta:
        model = RepairTicket
        fields = [
            'ticket_number',
            'customer_name', 'customer_phone', 'customer_email',
            'device_type', 'device_model', 'serial_number',
            'problem_desc', 'repair_type', 'priority',
            'cost_estimate', 'technician', 'notes',
        ]

    def create(self, validated_data):
        customer_name = validated_data.pop('customer_name')
        customer_phone = validated_data.pop('customer_phone')
        customer_email = validated_data.pop('customer_email', '')
        customer, _ = Customer.objects.get_or_create(
            phone=customer_phone,
            defaults={'name': customer_name, 'email': customer_email}
        )
        ticket = RepairTicket.objects.create(customer=customer, **validated_data)
        RepairStatusUpdate.objects.create(
            ticket=ticket,
            old_status=None,
            new_status=RepairTicket.RECEIVED,
            comment="Ticket créé — appareil reçu",
            updated_by=self.context['request'].user,
        )
        return ticket


class PublicTrackingSerializer(serializers.ModelSerializer):
    """Safe public serializer — no internal/admin info"""
    status_display = serializers.CharField(read_only=True)
    device_type_label = serializers.CharField(source='device_type_display', read_only=True)
    customer_name = serializers.CharField(source='customer.name', read_only=True)
    status_updates = RepairStatusUpdateSerializer(many=True, read_only=True)

    class Meta:
        model = RepairTicket
        fields = [
            'ticket_number', 'customer_name',
            'device_type', 'device_type_label', 'device_model',
            'repair_type', 'status', 'status_display',
            'cost_estimate', 'final_cost',
            'created_at', 'updated_at', 'delivered_at',
            'status_updates',
        ]


class StatsSerializer(serializers.Serializer):
    total = serializers.IntegerField()
    by_status = serializers.DictField()
    by_device = serializers.DictField()
    urgent = serializers.IntegerField()
    ready_to_pickup = serializers.IntegerField()
