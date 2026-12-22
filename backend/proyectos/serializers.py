from rest_framework import serializers
from .models import Cliente, Comentario, Entregable, Proyecto


class EntregableSerializer(serializers.ModelSerializer):
    atrasado = serializers.BooleanField(read_only=True)

    class Meta:
        model = Entregable
        fields = "__all__"

    def validate(self, data):
        proyecto = data.get("proyecto") or self.instance.proyecto
        if not self.instance and proyecto.estado == Proyecto.Estado.FINALIZADO:
            raise serializers.ValidationError("No se agregan entregables a un proyecto finalizado.")
        fecha = data.get("fecha")
        if fecha and fecha < proyecto.fecha_inicio:
            raise serializers.ValidationError({"fecha": "Es anterior al inicio del proyecto."})
        return data


class ComentarioSerializer(serializers.ModelSerializer):
    class Meta:
        model = Comentario
        fields = "__all__"


class ProyectoSerializer(serializers.ModelSerializer):
    cliente = serializers.CharField(source="cliente.nombre", max_length=100)
    progreso = serializers.IntegerField(read_only=True)
    dias_restantes = serializers.IntegerField(read_only=True)
    estado_visual = serializers.CharField(read_only=True)
    entregables = EntregableSerializer(many=True, read_only=True)
    comentarios = ComentarioSerializer(many=True, read_only=True)

    class Meta:
        model = Proyecto
        fields = "__all__"

    def validate(self, data):
        def valor(campo):
            return data.get(campo, getattr(self.instance, campo, None))

        inicio, entrega = valor("fecha_inicio"), valor("fecha_entrega")
        if inicio and entrega and entrega < inicio:
            raise serializers.ValidationError({"fecha_entrega": "La entrega no puede ser anterior al inicio."})
        nuevo = data.get("estado")
        anterior = getattr(self.instance, "estado", None)
        if nuevo == "FINALIZADO" and (not self.instance or self.instance.entregables.filter(entregado=False).exists()):
            raise serializers.ValidationError({"estado": "Faltan entregables por entregar."})
        if anterior == "FINALIZADO" and nuevo == "PENDIENTE":
            raise serializers.ValidationError({"estado": "Un proyecto finalizado solo puede reabrirse En progreso."})
        return data

    def _cliente(self, data):
        if "cliente" in data:
            data["cliente"], _ = Cliente.objects.get_or_create(nombre=data["cliente"]["nombre"].strip())
        return data

    def create(self, data):
        return super().create(self._cliente(data))

    def update(self, obj, data):
        return super().update(obj, self._cliente(data))
