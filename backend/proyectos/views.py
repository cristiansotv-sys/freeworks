from rest_framework import viewsets
from .models import Comentario, Entregable, Proyecto
from .serializers import ComentarioSerializer, EntregableSerializer, ProyectoSerializer


class ProyectoViewSet(viewsets.ModelViewSet):
    queryset = Proyecto.objects.select_related("cliente").prefetch_related("entregables", "comentarios").order_by("fecha_entrega")
    serializer_class = ProyectoSerializer


class EntregableViewSet(viewsets.ModelViewSet):
    queryset = Entregable.objects.all()
    serializer_class = EntregableSerializer


class ComentarioViewSet(viewsets.ModelViewSet):
    queryset = Comentario.objects.all()
    serializer_class = ComentarioSerializer
