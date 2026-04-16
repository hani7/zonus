from django.contrib import admin
from .models import Customer, RepairTicket, RepairStatusUpdate


class RepairStatusUpdateInline(admin.TabularInline):
    model = RepairStatusUpdate
    extra = 0
    readonly_fields = ['old_status', 'new_status', 'updated_by', 'timestamp']
    can_delete = False


@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):
    list_display = ['name', 'phone', 'email', 'created_at']
    search_fields = ['name', 'phone', 'email']


@admin.register(RepairTicket)
class RepairTicketAdmin(admin.ModelAdmin):
    list_display = ['ticket_number', 'customer', 'device_type', 'device_model', 'repair_type', 'status', 'priority', 'technician', 'created_at']
    list_filter = ['status', 'device_type', 'priority', 'repair_type', 'technician']
    search_fields = ['ticket_number', 'customer__name', 'customer__phone', 'device_model']
    readonly_fields = ['ticket_number', 'created_at', 'updated_at', 'delivered_at']
    inlines = [RepairStatusUpdateInline]
    list_per_page = 25

    fieldsets = (
        ('Informations ticket', {
            'fields': ('ticket_number', 'status', 'priority', 'technician')
        }),
        ('Client', {
            'fields': ('customer',)
        }),
        ('Appareil', {
            'fields': ('device_type', 'device_model', 'serial_number')
        }),
        ('Réparation', {
            'fields': ('repair_type', 'problem_desc', 'diagnosis', 'notes')
        }),
        ('Tarification', {
            'fields': ('cost_estimate', 'final_cost')
        }),
        ('Dates', {
            'fields': ('created_at', 'updated_at', 'delivered_at')
        }),
    )


@admin.register(RepairStatusUpdate)
class RepairStatusUpdateAdmin(admin.ModelAdmin):
    list_display = ['ticket', 'old_status', 'new_status', 'updated_by', 'timestamp']
    readonly_fields = ['ticket', 'old_status', 'new_status', 'updated_by', 'timestamp']
