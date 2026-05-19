<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Post;
use ApiPlatform\Metadata\Put;
use ApiPlatform\Metadata\Patch;
use ApiPlatform\Metadata\Delete;
use App\Repository\RutinaEjerciciosRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;

/**
 * @description Entidad intermedia que gestiona la relación entre una Rutina y sus Ejercicios.
 * Incluye metadatos sobre el orden de ejecución y los objetivos de series/repeticiones. [cite: 2025-10-27]
 */
#[ORM\Entity(repositoryClass: RutinaEjerciciosRepository::class)]
#[ApiResource(
    normalizationContext: ['groups' => ['rutina:read']],
    denormalizationContext: ['groups' => ['rutina:write']],
    operations: [
        new Get(),
        new GetCollection(),
        new Post(),
        new Put(),
        new Patch(),
        new Delete()
    ]
)]
class RutinaEjercicios
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['rutina:read'])]
    private ?int $id = null;

    /** @description El orden de aparición del ejercicio dentro de la rutina. [cite: 2025-10-27] */
    #[ORM\Column]
    #[Groups(['rutina:read', 'rutina:write'])]
    private ?int $orden = null;

    /** @description Cantidad de repeticiones objetivo por cada serie (Formato JSON array). [cite: 2025-10-27] */
    #[ORM\Column(type: Types::JSON)]
    #[Groups(['rutina:read', 'rutina:write'])]
    private array $repsObjetivo = [];

    /** @description Vínculo con la entidad Rutina. [cite: 2025-10-27] */
    #[ORM\ManyToOne(inversedBy: 'rutinaEjercicios')]
    #[ORM\JoinColumn(nullable: false)]
    // --- AQUÍ ESTÁ LA MAGIA: Quitamos 'rutina:read' para evitar el bucle infinito ---
    #[Groups(['rutina:write'])]
    private ?Rutinas $idRutina = null;

    /** @description Vínculo con la entidad Ejercicio. [cite: 2025-10-27] */
    #[ORM\ManyToOne(inversedBy: 'rutinaEjercicios')]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['rutina:read', 'rutina:write'])]
    private ?Ejercicios $idEjercicio = null;

    /**
     * @return int|null Identificador único del registro. [cite: 2025-10-27]
     */
    public function getId(): ?int
    {
        return $this->id;
    }

    /**
     * @return int|null El orden asignado. [cite: 2025-10-27]
     */
    public function getOrden(): ?int
    {
        return $this->orden;
    }

    /**
     * @param int $orden Establece la posición del ejercicio. [cite: 2025-10-27]
     * @return static
     */
    public function setOrden(int $orden): static
    {
        $this->orden = $orden;
        return $this;
    }

    public function getRepsObjetivo(): array
    {
        return $this->repsObjetivo;
    }

    public function setRepsObjetivo(array $repsObjetivo): static
    {
        $this->repsObjetivo = $repsObjetivo;
        return $this;
    }

    /**
     * @return Rutinas|null La rutina asociada. [cite: 2025-10-27]
     */
    public function getIdRutina(): ?Rutinas
    {
        return $this->idRutina;
    }

    /**
     * @param Rutinas|null $idRutina Asigna la rutina correspondiente. [cite: 2025-10-27]
     * @return static
     */
    public function setIdRutina(?Rutinas $idRutina): static
    {
        $this->idRutina = $idRutina;
        return $this;
    }

    /**
     * @return Ejercicios|null El ejercicio asociado. [cite: 2025-10-27]
     */
    public function getIdEjercicio(): ?Ejercicios
    {
        return $this->idEjercicio;
    }

    /**
     * @param Ejercicios|null $idEjercicio Asigna el ejercicio correspondiente. [cite: 2025-10-27]
     * @return static
     */
    public function setIdEjercicio(?Ejercicios $idEjercicio): static
    {
        $this->idEjercicio = $idEjercicio;
        return $this;
    }
}