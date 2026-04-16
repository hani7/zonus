from django.shortcuts import get_object_or_404
from rest_framework import viewsets, status, filters
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.views import TokenObtainPairView
from django.contrib.auth.models import User
from django.db.models import Count
from .models import Customer, RepairTicket, RepairStatusUpdate
from .serializers import (
    CustomerSerializer, RepairTicketListSerializer,
    RepairTicketDetailSerializer, TicketCreateSerializer,
    PublicTrackingSerializer, StatsSerializer, UserSerializer
)
from .pdf_utils import generate_ticket_pdf
from django.http import HttpResponse, Http404


class CustomerViewSet(viewsets.ModelViewSet):
    queryset = Customer.objects.all()
    serializer_class = CustomerSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.SearchFilter]
    search_fields = ['name', 'phone', 'email']


class RepairTicketViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['ticket_number', 'customer__name', 'customer__phone', 'device_model']
    ordering_fields = ['created_at', 'updated_at', 'priority', 'status']
    ordering = ['-created_at']

    def get_queryset(self):
        queryset = RepairTicket.objects.select_related('customer', 'technician').prefetch_related('status_updates')
        # Filter by status
        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        # Filter by device type
        device_filter = self.request.query_params.get('device_type')
        if device_filter:
            queryset = queryset.filter(device_type=device_filter)
        # Filter by technician
        tech_filter = self.request.query_params.get('technician')
        if tech_filter:
            queryset = queryset.filter(technician_id=tech_filter)
        # Filter by priority
        priority_filter = self.request.query_params.get('priority')
        if priority_filter:
            queryset = queryset.filter(priority=priority_filter)
        return queryset

    def get_serializer_class(self):
        if self.action == 'create':
            return TicketCreateSerializer
        if self.action in ['retrieve', 'update', 'partial_update']:
            return RepairTicketDetailSerializer
        return RepairTicketListSerializer

    def perform_create(self, serializer):
        serializer.save()

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        old_status = instance.status
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        ticket = serializer.save()
        # Auto-log status change
        new_status = ticket.status
        if old_status != new_status:
            RepairStatusUpdate.objects.create(
                ticket=ticket,
                old_status=old_status,
                new_status=new_status,
                comment=request.data.get('status_comment', ''),
                updated_by=request.user,
            )
        return Response(serializer.data)

    @action(detail=True, methods=['post'], url_path='update-status')
    def update_status(self, request, pk=None):
        ticket = self.get_object()
        new_status = request.data.get('status')
        comment = request.data.get('comment', '')
        if not new_status:
            return Response({'error': 'Le champ status est requis.'}, status=status.HTTP_400_BAD_REQUEST)
        valid_statuses = [s[0] for s in RepairTicket.STATUS_CHOICES]
        if new_status not in valid_statuses:
            return Response({'error': 'Statut invalide.'}, status=status.HTTP_400_BAD_REQUEST)
        old_status = ticket.status
        ticket.status = new_status
        ticket.save()
        RepairStatusUpdate.objects.create(
            ticket=ticket,
            old_status=old_status,
            new_status=new_status,
            comment=comment,
            updated_by=request.user,
        )
        serializer = RepairTicketDetailSerializer(ticket, context={'request': request})
        return Response(serializer.data)

    @action(detail=True, methods=['get'], url_path='pdf', permission_classes=[AllowAny])
    def download_pdf(self, request, pk=None):
        ticket = self.get_object()
        pdf_buffer = generate_ticket_pdf(ticket)
        response = HttpResponse(pdf_buffer, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="{ticket.ticket_number}.pdf"'
        return response


@api_view(['GET'])
@permission_classes([AllowAny])
def public_track(request, ticket_number):
    """Public endpoint — no authentication required"""
    query = ticket_number.strip()
    ticket = RepairTicket.objects.filter(ticket_number__iexact=query).first()
    if not ticket:
        ticket = RepairTicket.objects.filter(customer__phone__endswith=query).order_by('-created_at').first()
    
    if not ticket:
        raise Http404("Ticket not found")

    serializer = PublicTrackingSerializer(ticket)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def stats_view(request):
    """Dashboard statistics"""
    tickets = RepairTicket.objects.all()
    by_status = {s: tickets.filter(status=s).count() for s, _ in RepairTicket.STATUS_CHOICES}
    by_device = {d: tickets.filter(device_type=d).count() for d, _ in RepairTicket.DEVICE_CHOICES}
    data = {
        'total': tickets.count(),
        'by_status': by_status,
        'by_device': by_device,
        'urgent': tickets.filter(priority=RepairTicket.URGENT).exclude(status__in=[RepairTicket.DELIVERED, RepairTicket.CANCELLED]).count(),
        'ready_to_pickup': tickets.filter(status=RepairTicket.READY).count(),
    }
    return Response(data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def technicians_list(request):
    users = User.objects.filter(is_active=True)
    serializer = UserSerializer(users, many=True)
    return Response(serializer.data)
