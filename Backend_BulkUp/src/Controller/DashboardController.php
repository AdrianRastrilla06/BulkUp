<?php

namespace App\Controller;

use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Annotation\Route;
use App\Entity\Sesiones;
use App\Entity\ResultadosEjercicio;

class DashboardController extends AbstractController
{
    // Función de ayuda para convertir segundos a formato "1h 15m" o "45m"
    private function formatearSegundos(?int $segundos): string
    {
        if (!$segundos) return '0m';
        $horas = floor($segundos / 3600);
        $minutos = floor(($segundos % 3600) / 60);
        return $horas > 0 ? "{$horas}h {$minutos}m" : "{$minutos}m";
    }

    #[Route('/api/dashboard/resumen/{idUsuario}', name: 'api_dashboard_resumen', methods: ['GET'])]
    public function getResumen(int $idUsuario, EntityManagerInterface $em): JsonResponse
    {
        $inicioMes = new \DateTime('first day of this month 00:00:00');
        $finMes = new \DateTime('last day of this month 23:59:59');
        $inicioSemana = new \DateTime('monday this week 00:00:00');
        $finSemana = new \DateTime('sunday this week 23:59:59');

        // 1. DÍAS ENTRENADOS ESTE MES
        $sesionesMes = $em->createQueryBuilder()
            ->select('s.fecha')
            ->from(Sesiones::class, 's')
            ->where('s.idUsuario = :userId')
            ->andWhere('s.fecha >= :inicioMes')
            ->andWhere('s.fecha <= :finMes')
            ->setParameter('userId', $idUsuario)
            ->setParameter('inicioMes', $inicioMes)
            ->setParameter('finMes', $finMes)
            ->getQuery()
            ->getResult();

        $diasMes = [];
        foreach ($sesionesMes as $s) {
            $diasMes[] = (int)$s['fecha']->format('d');
        }
        $diasMes = array_values(array_unique($diasMes));

        // 2. CÓMPUTO VOLUMEN/SERIES: SEMANA Y MES
        $statsSemana = $em->createQueryBuilder()
            ->select('SUM(re.pesoLogrado * re.repsLogrado) as volumen', 'COUNT(re.id) as series')
            ->from(ResultadosEjercicio::class, 're')
            ->join('re.idSesion', 's')
            ->where('s.idUsuario = :userId')
            ->andWhere('s.fecha >= :inicioSemana')
            ->andWhere('s.fecha <= :finSemana')
            ->setParameter('userId', $idUsuario)
            ->setParameter('inicioSemana', $inicioSemana)
            ->setParameter('finSemana', $finSemana)
            ->getQuery()
            ->getSingleResult();

        $statsMes = $em->createQueryBuilder()
            ->select('SUM(re.pesoLogrado * re.repsLogrado) as volumen', 'COUNT(re.id) as series')
            ->from(ResultadosEjercicio::class, 're')
            ->join('re.idSesion', 's')
            ->where('s.idUsuario = :userId')
            ->andWhere('s.fecha >= :inicioMes')
            ->andWhere('s.fecha <= :finMes')
            ->setParameter('userId', $idUsuario)
            ->setParameter('inicioMes', $inicioMes)
            ->setParameter('finMes', $finMes)
            ->getQuery()
            ->getSingleResult();

        // 3. CÓMPUTO TIEMPOS (Consultamos la tabla Sesiones directamente)
        $tiempoSemana = $em->createQueryBuilder()
            ->select('SUM(s.tiempo)')
            ->from(Sesiones::class, 's')
            ->where('s.idUsuario = :userId')
            ->andWhere('s.fecha >= :inicioSemana')
            ->andWhere('s.fecha <= :finSemana')
            ->setParameter('userId', $idUsuario)
            ->setParameter('inicioSemana', $inicioSemana)
            ->setParameter('finSemana', $finSemana)
            ->getQuery()
            ->getSingleScalarResult();

        $tiempoMes = $em->createQueryBuilder()
            ->select('SUM(s.tiempo)')
            ->from(Sesiones::class, 's')
            ->where('s.idUsuario = :userId')
            ->andWhere('s.fecha >= :inicioMes')
            ->andWhere('s.fecha <= :finMes')
            ->setParameter('userId', $idUsuario)
            ->setParameter('inicioMes', $inicioMes)
            ->setParameter('finMes', $finMes)
            ->getQuery()
            ->getSingleScalarResult();

        // 4. DISTRIBUCIÓN MUSCULAR
        $musculosDb = $em->createQueryBuilder()
            ->select('e.musculoPrincipal as nombre', 'COUNT(re.id) as total')
            ->from(ResultadosEjercicio::class, 're')
            ->join('re.idSesion', 's')
            ->join('re.idEjercicio', 'e')
            ->where('s.idUsuario = :userId')
            ->andWhere('s.fecha >= :inicioMes')
            ->andWhere('s.fecha <= :finMes')
            ->groupBy('e.musculoPrincipal')
            ->orderBy('total', 'DESC')
            ->setParameter('userId', $idUsuario)
            ->setParameter('inicioMes', $inicioMes)
            ->setParameter('finMes', $finMes)
            ->getQuery()
            ->getResult();

        $totalSeriesMes = array_sum(array_column($musculosDb, 'total')) ?: 1;
        $colores = ['bg-blue-500', 'bg-indigo-500', 'bg-emerald-500', 'bg-amber-500', 'bg-purple-500'];

        $estadisticasMusculos = [];
        foreach ($musculosDb as $index => $m) {
            if ($index >= 5) break;
            $porcentaje = round(($m['total'] / $totalSeriesMes) * 100);
            $estadisticasMusculos[] = [
                'nombre' => $m['nombre'] ?: 'Otro',
                'porcentaje' => $porcentaje,
                'color' => $colores[$index % count($colores)]
            ];
        }

        // 5. ÚLTIMO ENTRENAMIENTO Y LOGRO
        $ultimaSesion = $em->createQueryBuilder()
            ->select('s.id', 's.fecha', 's.tiempo', 'r.titulo')
            ->from(Sesiones::class, 's')
            ->join('s.idRutina', 'r')
            ->where('s.idUsuario = :userId')
            ->orderBy('s.fecha', 'DESC')
            ->setMaxResults(1)
            ->setParameter('userId', $idUsuario)
            ->getQuery()
            ->getOneOrNullResult();

        $ultimoEntrenamientoData = ['titulo' => 'Sin entrenamientos', 'fecha' => '-', 'volumen' => 0, 'tiempo' => '0m'];
        $logroData = ['ejercicio' => '-', 'peso' => 0, 'detalle' => 'Empieza a entrenar para ver tus récords'];

        if ($ultimaSesion) {
            $ultimoEntrenamientoData['titulo'] = $ultimaSesion['titulo'];

            $hoy = new \DateTime('today');
            $fechaSesionObj = new \DateTime($ultimaSesion['fecha']->format('Y-m-d'));
            $diferenciaDias = $hoy->diff($fechaSesionObj)->days;

            if ($diferenciaDias == 0) {
                $ultimoEntrenamientoData['fecha'] = 'Hoy';
            } elseif ($diferenciaDias == 1) {
                $ultimoEntrenamientoData['fecha'] = 'Ayer';
            } else {
                $ultimoEntrenamientoData['fecha'] = 'Hace ' . $diferenciaDias . ' días';
            }

            $volumenUltima = $em->createQueryBuilder()
                ->select('SUM(re.pesoLogrado * re.repsLogrado)')
                ->from(ResultadosEjercicio::class, 're')
                ->where('re.idSesion = :sesionId')
                ->setParameter('sesionId', $ultimaSesion['id'])
                ->getQuery()
                ->getSingleScalarResult();

            $ultimoEntrenamientoData['volumen'] = number_format($volumenUltima ?? 0, 0, ',', '.');
            $ultimoEntrenamientoData['tiempo'] = $this->formatearSegundos($ultimaSesion['tiempo']);

            $mejorSerie = $em->createQueryBuilder()
                ->select('MAX(re.pesoLogrado) as max_peso', 'e.nombre')
                ->from(ResultadosEjercicio::class, 're')
                ->join('re.idEjercicio', 'e')
                ->where('re.idSesion = :sesionId')
                ->groupBy('e.nombre')
                ->orderBy('max_peso', 'DESC')
                ->setMaxResults(1)
                ->setParameter('sesionId', $ultimaSesion['id'])
                ->getQuery()
                ->getOneOrNullResult();

            if ($mejorSerie) {
                $logroData['ejercicio'] = $mejorSerie['nombre'];
                $logroData['peso'] = $mejorSerie['max_peso'];
                $logroData['detalle'] = 'Mayor peso de la sesión';
            }
        }

        $data = [
            'diasEntrenadosMes' => $diasMes,
            'estadisticasMusculos' => $estadisticasMusculos,
            'datosComputo' => [
                'semana' => [
                    'volumen' => number_format($statsSemana['volumen'] ?? 0, 0, ',', '.'),
                    'series' => $statsSemana['series'] ?? 0,
                    'tiempo' => $this->formatearSegundos($tiempoSemana)
                ],
                'mes' => [
                    'volumen' => number_format($statsMes['volumen'] ?? 0, 0, ',', '.'),
                    'series' => $statsMes['series'] ?? 0,
                    'tiempo' => $this->formatearSegundos($tiempoMes)
                ]
            ],
            'ultimoEntrenamiento' => $ultimoEntrenamientoData,
            'logroUltimaRutina' => $logroData
        ];

        return new JsonResponse($data);
    }
}