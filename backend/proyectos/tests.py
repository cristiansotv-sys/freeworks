from datetime import date, timedelta
from rest_framework.test import APITestCase


class ProyectoTests(APITestCase):
    def crear(self, **extra):
        datos = {"nombre": "Demo", "descripcion": "Proyecto de prueba", "cliente": "ACME",
                 "fecha_inicio": date.today() - timedelta(days=5),
                 "fecha_entrega": date.today() + timedelta(days=5), **extra}
        return self.client.post("/api/proyectos/", datos, format="json")

    def test_progreso_y_finalizacion(self):
        pid = self.crear().data["id"]
        e = self.client.post("/api/entregables/", {"proyecto": pid, "titulo": "Uno", "descripcion": "Primero",
                             "fecha": date.today()}, format="json").data
        url = f"/api/proyectos/{pid}/"
        self.assertEqual(self.client.patch(url, {"estado": "FINALIZADO"}, format="json").status_code, 400)
        self.client.patch(f"/api/entregables/{e['id']}/", {"entregado": True}, format="json")
        self.assertEqual(self.client.get(url).data["progreso"], 100)
        self.assertEqual(self.client.patch(url, {"estado": "FINALIZADO"}, format="json").status_code, 200)

    def test_fechas_invalidas(self):
        self.assertEqual(self.crear(fecha_entrega=date.today() - timedelta(days=9)).status_code, 400)

    def test_atrasado(self):
        r = self.crear(fecha_entrega=date.today() - timedelta(days=1))
        self.assertEqual(r.data["estado_visual"], "ATRASADO")
