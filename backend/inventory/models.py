from django.db import models
from django.contrib.auth.models import User

class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    role = models.CharField(max_length=20, choices=[
        ('administrator', 'Administrator'),
        ('officer', 'Officer'),
    ])
    batch_id = models.CharField(max_length=50)

    def __str__(self):
        return f"{self.user.username} - {self.role}"

class Hardware(models.Model):
    name = models.CharField(max_length=100)
    category = models.CharField(max_length=50, choices=[
        ('Laptop', 'Laptop'),
        ('Desktop', 'Desktop'),
        ('Monitor', 'Monitor'),
        ('Printer', 'Printer'),
        ('Tablet', 'Tablet'),
        ('Phone', 'Phone'),
        ('Server', 'Server'),
        ('Network Equipment', 'Network Equipment'),
        ('Gun', 'Gun'),
        ('Grenade', 'Grenade'),
        ('Taser', 'Taser'),
        ('Laser', 'Laser'),
        ('Other', 'Other'),
    ])
    serial_number = models.CharField(max_length=100, unique=True)
    purchase_date = models.DateField()
    status = models.CharField(max_length=20, choices=[
        ('available', 'Available'),
        ('in_use', 'In Use'),
        ('under_maintenance', 'Under Maintenance'),
        ('retired', 'Retired'),
    ])
    assigned_to = models.CharField(max_length=100, blank=True, null=True)
    location = models.CharField(max_length=100)
    stock_quantity = models.PositiveIntegerField(default=1)
    available_quantity = models.PositiveIntegerField(default=0)
    in_use_quantity = models.PositiveIntegerField(default=0)
    under_maintenance_quantity = models.PositiveIntegerField(default=0)
    retired_quantity = models.PositiveIntegerField(default=0)
    remarks = models.TextField(blank=True, null=True)

    def __str__(self):
        return f"{self.name} ({self.serial_number})"

    def save(self, *args, **kwargs):
        # Update total stock_quantity based on individual quantities
        self.stock_quantity = (
            self.available_quantity +
            self.in_use_quantity +
            self.under_maintenance_quantity +
            self.retired_quantity
        )
        super().save(*args, **kwargs)

class HardwareRequest(models.Model):
    hardware = models.ForeignKey(Hardware, on_delete=models.CASCADE)
    requested_by = models.ForeignKey(User, on_delete=models.CASCADE)
    quantity_requested = models.PositiveIntegerField()
    reason = models.TextField()
    status = models.CharField(max_length=20, choices=[
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
        ('fulfilled', 'Fulfilled'),
    ], default='pending')
    requested_date = models.DateTimeField(auto_now_add=True)
    approved_date = models.DateTimeField(null=True, blank=True)
    approved_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='approved_requests')

    def __str__(self):
        return f"{self.requested_by.username} - {self.hardware.name} ({self.quantity_requested})"
