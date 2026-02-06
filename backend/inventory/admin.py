from django.contrib import admin
from .models import Hardware

@admin.register(Hardware)
class HardwareAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'serial_number', 'status', 'location', 'assigned_to', 'purchase_date')
    search_fields = ('name', 'serial_number', 'category', 'assigned_to')
    list_filter = ('status', 'category', 'location', 'purchase_date')
    ordering = ('-purchase_date',)
    readonly_fields = ('id',)
    fieldsets = (
        ('Basic Information', {
            'fields': ('name', 'category', 'serial_number')
        }),
        ('Status & Assignment', {
            'fields': ('status', 'assigned_to', 'location')
        }),
        ('Purchase Details', {
            'fields': ('purchase_date',)
        }),
        ('Additional Notes', {
            'fields': ('remarks',),
            'classes': ('collapse',)
        }),
    )
