from django.db import models
from django.contrib.auth.models import User
import uuid
from django.utils import timezone


class Customer(models.Model):
    name = models.CharField(max_length=200, verbose_name="Nom complet")
    phone = models.CharField(max_length=20, verbose_name="Téléphone")
    email = models.EmailField(blank=True, null=True, verbose_name="Email")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Client"
        verbose_name_plural = "Clients"
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} ({self.phone})"


class RepairTicket(models.Model):
    # Device Types
    IPHONE = 'IPHONE'
    MACBOOK = 'MACBOOK'
    IPAD = 'IPAD'
    APPLE_WATCH = 'APPLE_WATCH'
    OTHER = 'OTHER'

    DEVICE_CHOICES = [
        (IPHONE, 'iPhone'),
        (MACBOOK, 'MacBook / iMac'),
        (IPAD, 'iPad'),
        (APPLE_WATCH, 'Apple Watch'),
        (OTHER, 'Autre'),
    ]

    # Repair Types
    SCREEN = 'SCREEN'
    BATTERY = 'BATTERY'
    CHARGE_PORT = 'CHARGE_PORT'
    MOTHERBOARD = 'MOTHERBOARD'
    CAMERA = 'CAMERA'
    WATER = 'WATER'
    SOFTWARE = 'SOFTWARE'
    UPGRADE = 'UPGRADE'
    OTHER_REPAIR = 'OTHER_REPAIR'

    REPAIR_TYPE_CHOICES = [
        (SCREEN, 'Remplacement écran'),
        (BATTERY, 'Changement batterie'),
        (CHARGE_PORT, 'Connecteur de charge'),
        (MOTHERBOARD, 'Réparation carte mère'),
        (CAMERA, 'Caméra / Face ID'),
        (WATER, 'Désoxydation'),
        (SOFTWARE, 'Problème logiciel'),
        (UPGRADE, 'Mise à niveau (SSD/RAM)'),
        (OTHER_REPAIR, 'Autre'),
    ]

    # Status
    RECEIVED = 'RECEIVED'
    DIAGNOSING = 'DIAGNOSING'
    REPAIRING = 'REPAIRING'
    WAITING_PARTS = 'WAITING_PARTS'
    READY = 'READY'
    DELIVERED = 'DELIVERED'
    CANCELLED = 'CANCELLED'

    STATUS_CHOICES = [
        (RECEIVED, 'Reçu'),
        (DIAGNOSING, 'En diagnostic'),
        (REPAIRING, 'En réparation'),
        (WAITING_PARTS, 'En attente de pièces'),
        (READY, 'Prêt à récupérer'),
        (DELIVERED, 'Livré'),
        (CANCELLED, 'Annulé'),
    ]

    # Priority
    NORMAL = 'NORMAL'
    URGENT = 'URGENT'

    PRIORITY_CHOICES = [
        (NORMAL, 'Normal'),
        (URGENT, 'Urgent'),
    ]

    ticket_number = models.CharField(max_length=20, unique=True, editable=False, verbose_name="N° Ticket")
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='tickets', verbose_name="Client")
    device_type = models.CharField(max_length=20, choices=DEVICE_CHOICES, verbose_name="Type d'appareil")
    device_model = models.CharField(max_length=100, verbose_name="Modèle (ex: iPhone 14 Pro)")
    serial_number = models.CharField(max_length=100, blank=True, null=True, verbose_name="N° de série")
    problem_desc = models.TextField(verbose_name="Description du problème")
    diagnosis = models.TextField(blank=True, null=True, verbose_name="Diagnostic technicien")
    repair_type = models.CharField(max_length=20, choices=REPAIR_TYPE_CHOICES, verbose_name="Type de réparation")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=RECEIVED, verbose_name="Statut")
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default=NORMAL, verbose_name="Priorité")
    cost_estimate = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True, verbose_name="Devis estimatif (DA)")
    final_cost = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True, verbose_name="Coût final (DA)")
    technician = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='assigned_tickets', verbose_name="Technicien assigné")
    notes = models.TextField(blank=True, null=True, verbose_name="Notes internes")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Date de réception")
    updated_at = models.DateTimeField(auto_now=True)
    delivered_at = models.DateTimeField(null=True, blank=True, verbose_name="Date de livraison")

    class Meta:
        verbose_name = "Ticket de réparation"
        verbose_name_plural = "Tickets de réparation"
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.ticket_number:
            year = timezone.now().year
            count = RepairTicket.objects.filter(created_at__year=year).count() + 1
            self.ticket_number = f"ZTP-{year}-{count:04d}"
        if self.status == self.DELIVERED and not self.delivered_at:
            self.delivered_at = timezone.now()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.ticket_number} — {self.customer.name} ({self.device_model})"

    @property
    def status_display(self):
        return dict(self.STATUS_CHOICES).get(self.status, self.status)

    @property
    def device_type_display(self):
        return dict(self.DEVICE_CHOICES).get(self.device_type, self.device_type)


class RepairStatusUpdate(models.Model):
    ticket = models.ForeignKey(RepairTicket, on_delete=models.CASCADE, related_name='status_updates', verbose_name="Ticket")
    old_status = models.CharField(max_length=20, blank=True, null=True)
    new_status = models.CharField(max_length=20)
    comment = models.TextField(blank=True, null=True, verbose_name="Commentaire")
    updated_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, verbose_name="Mis à jour par")
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "Mise à jour de statut"
        verbose_name_plural = "Mises à jour de statut"
        ordering = ['timestamp']

    def __str__(self):
        return f"{self.ticket.ticket_number}: {self.old_status} → {self.new_status}"
