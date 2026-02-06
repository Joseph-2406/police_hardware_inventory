from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Hardware, UserProfile, HardwareRequest

class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = ['role', 'batch_id']

class UserSerializer(serializers.ModelSerializer):
    profile = UserProfileSerializer()

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'profile']

class HardwareSerializer(serializers.ModelSerializer):
    class Meta:
        model = Hardware
        fields = '__all__'
        extra_kwargs = {
            'status': {'default': 'available'}
        }

class HardwareRequestSerializer(serializers.ModelSerializer):
    hardware_name = serializers.CharField(source='hardware.name', read_only=True)
    requested_by_name = serializers.CharField(source='requested_by.username', read_only=True)
    approved_by_name = serializers.CharField(source='approved_by.username', read_only=True)

    class Meta:
        model = HardwareRequest
        fields = [
            'id', 'hardware', 'hardware_name', 'requested_by', 'requested_by_name',
            'quantity_requested', 'reason', 'status', 'requested_date',
            'approved_date', 'approved_by', 'approved_by_name'
        ]
        read_only_fields = ['requested_by', 'requested_date', 'approved_date', 'approved_by']
