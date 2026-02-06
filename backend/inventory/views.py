from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework_simplejwt.views import TokenObtainPairView
from django.contrib.auth.models import User
from django.contrib.auth.hashers import make_password
from django.utils import timezone
from .models import Hardware, UserProfile, HardwareRequest
from .serializers import HardwareSerializer, UserSerializer, UserProfileSerializer, HardwareRequestSerializer

class CustomTokenObtainPairView(TokenObtainPairView):
    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        if response.status_code == 200:
            user = User.objects.get(username=request.data['username'])
            try:
                profile = user.userprofile
                response.data['user'] = {
                    'id': user.id,
                    'username': user.username,
                    'email': user.email,
                    'role': profile.role,
                    'batch_id': profile.batch_id
                }
            except UserProfile.DoesNotExist:
                response.data['user'] = {
                    'id': user.id,
                    'username': user.username,
                    'email': user.email,
                    'role': None,
                    'batch_id': None
                }
        return response

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_user_profile(request):
    user = request.user
    try:
        profile = user.userprofile
        return Response({
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'role': profile.role,
            'batch_id': profile.batch_id
        })
    except UserProfile.DoesNotExist:
        return Response({
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'role': None,
            'batch_id': None
        })

class HardwareViewSet(viewsets.ModelViewSet):
    queryset = Hardware.objects.all()
    serializer_class = HardwareSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        try:
            profile = user.userprofile
            if profile.role == 'officer':
                return Hardware.objects.filter(status='available')
        except UserProfile.DoesNotExist:
            pass
        return Hardware.objects.all()

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

    def perform_create(self, serializer):
        user = self.request.user
        try:
            profile = user.userprofile
            if profile.role == 'administrator':
                serializer.save()
            else:
                raise PermissionDenied("Only administrators can add hardware")
        except UserProfile.DoesNotExist:
            raise PermissionDenied("User profile not found")

    def create(self, request, *args, **kwargs):
        print(f"Create request data: {request.data}")
        try:
            response = super().create(request, *args, **kwargs)
            print(f"Create response: {response.data}")
            return response
        except Exception as e:
            print(f"Create error: {str(e)}")
            raise

    def perform_update(self, serializer):
        user = self.request.user
        try:
            profile = user.userprofile
            if profile.role == 'administrator':
                serializer.save()
            else:
                raise PermissionDenied("Only administrators can update hardware")
        except UserProfile.DoesNotExist:
            raise PermissionDenied("User profile not found")

    def perform_destroy(self, instance):
        user = self.request.user
        try:
            profile = user.userprofile
            if profile.role == 'administrator':
                instance.delete()
            else:
                raise PermissionDenied("Only administrators can delete hardware")
        except UserProfile.DoesNotExist:
            raise PermissionDenied("User profile not found")

@api_view(['POST'])
@permission_classes([AllowAny])
def signup(request):
    username = request.data.get('username')
    email = request.data.get('email')
    password = request.data.get('password')
    batch_id = request.data.get('batch_id')

    if not all([username, email, password, batch_id]):
        return Response({'error': 'All fields are required'}, status=status.HTTP_400_BAD_REQUEST)

    if User.objects.filter(username=username).exists():
        return Response({'error': 'Username already exists'}, status=status.HTTP_400_BAD_REQUEST)

    if User.objects.filter(email=email).exists():
        return Response({'error': 'Email already exists'}, status=status.HTTP_400_BAD_REQUEST)

    user = User.objects.create(
        username=username,
        email=email,
        password=make_password(password)
    )

    UserProfile.objects.create(
        user=user,
        role='officer',
        batch_id=batch_id
    )

    return Response({'message': 'User created successfully'}, status=status.HTTP_201_CREATED)

class HardwareRequestViewSet(viewsets.ModelViewSet):
    queryset = HardwareRequest.objects.all()
    serializer_class = HardwareRequestSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        try:
            profile = user.userprofile
            if profile.role == 'officer':
                return HardwareRequest.objects.filter(requested_by=user)
            elif profile.role == 'administrator':
                return HardwareRequest.objects.all()
        except UserProfile.DoesNotExist:
            pass
        return HardwareRequest.objects.none()

    def perform_create(self, serializer):
        user = self.request.user
        try:
            profile = user.userprofile
            if profile.role == 'officer':
                serializer.save(requested_by=user)
            else:
                raise PermissionDenied("Only officers can create requests")
        except UserProfile.DoesNotExist:
            raise PermissionDenied("User profile not found")

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        hardware_request = self.get_object()
        user = request.user

        try:
            profile = user.userprofile
            if profile.role != 'administrator':
                return Response({'error': 'Only administrators can approve requests'}, status=status.HTTP_403_FORBIDDEN)
        except UserProfile.DoesNotExist:
            return Response({'error': 'User profile not found'}, status=status.HTTP_403_FORBIDDEN)

        if hardware_request.status != 'pending':
            return Response({'error': 'Request is not pending'}, status=status.HTTP_400_BAD_REQUEST)

        # Check if enough available quantity
        if hardware_request.hardware.available_quantity < hardware_request.quantity_requested:
            return Response({'error': 'Insufficient available quantity'}, status=status.HTTP_400_BAD_REQUEST)

        # Update quantities
        hardware = hardware_request.hardware
        hardware.available_quantity -= hardware_request.quantity_requested
        hardware.in_use_quantity += hardware_request.quantity_requested
        hardware.save()

        # Update request
        hardware_request.status = 'approved'
        hardware_request.approved_by = user
        hardware_request.approved_date = timezone.now()
        hardware_request.save()

        return Response({'message': 'Request approved successfully'})

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        hardware_request = self.get_object()
        user = request.user

        try:
            profile = user.userprofile
            if profile.role != 'administrator':
                return Response({'error': 'Only administrators can reject requests'}, status=status.HTTP_403_FORBIDDEN)
        except UserProfile.DoesNotExist:
            return Response({'error': 'User profile not found'}, status=status.HTTP_403_FORBIDDEN)

        if hardware_request.status != 'pending':
            return Response({'error': 'Request is not pending'}, status=status.HTTP_400_BAD_REQUEST)

        hardware_request.status = 'rejected'
        hardware_request.approved_by = user
        hardware_request.approved_date = timezone.now()
        hardware_request.save()

        return Response({'message': 'Request rejected successfully'})

    @action(detail=True, methods=['post'])
    def fulfill(self, request, pk=None):
        hardware_request = self.get_object()
        user = request.user

        try:
            profile = user.userprofile
            if profile.role != 'administrator':
                return Response({'error': 'Only administrators can fulfill requests'}, status=status.HTTP_403_FORBIDDEN)
        except UserProfile.DoesNotExist:
            return Response({'error': 'User profile not found'}, status=status.HTTP_403_FORBIDDEN)

        if hardware_request.status != 'approved':
            return Response({'error': 'Request is not approved'}, status=status.HTTP_400_BAD_REQUEST)

        hardware_request.status = 'fulfilled'
        hardware_request.save()

        return Response({'message': 'Request fulfilled successfully'})
