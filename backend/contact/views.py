from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from config.throttling import ContactRateThrottle

from .serializers import ContactMessageSerializer

CONTACT_SUCCESS_RESPONSE = {
    'detail': 'Your message has been received. We will respond within two working days.',
}


class ContactView(APIView):
    """Accept public contact submissions with honeypot filtering and IP throttling."""

    permission_classes = (AllowAny,)
    throttle_classes = (ContactRateThrottle,)

    def post(self, request):
        # Silent honeypot trap: return 201 without saving when bots fill the hidden field.
        honeypot = request.data.get('website') if hasattr(request.data, 'get') else None
        if honeypot is not None and str(honeypot).strip():
            return Response(CONTACT_SUCCESS_RESPONSE, status=status.HTTP_201_CREATED)

        serializer = ContactMessageSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(CONTACT_SUCCESS_RESPONSE, status=status.HTTP_201_CREATED)
