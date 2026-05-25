<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;//conectar con api
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Post;
use ApiPlatform\Metadata\Put;
use ApiPlatform\Metadata\Patch;
use ApiPlatform\Metadata\Delete;
use App\Repository\UsuariosRepository;
use App\State\UserPasswordHasherProcessor; //registro
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface;
use Symfony\Component\Security\Core\User\UserInterface;

#[ORM\Entity(repositoryClass: UsuariosRepository::class)]
#[ApiResource(
    operations: [
        new Get(),
        new GetCollection(),
        //al crear usuarios asignamos userPassword
        new Post(processor: UserPasswordHasherProcessor::class),
        new Put(processor: UserPasswordHasherProcessor::class),
        new Patch(processor: UserPasswordHasherProcessor::class),
        new Delete()
    ]
)]
class Usuarios implements UserInterface, PasswordAuthenticatedUserInterface
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 50)]
    private ?string $nombreUsuario = null;

    #[ORM\Column(length: 100)]
    private ?string $email = null;

    #[ORM\Column(length: 255)]
    private ?string $password = null;

    #[ORM\Column]
    private ?\DateTime $fechaRegistro = null;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    private ?string $biografia = null;

    #[ORM\Column(length: 255, nullable: true)]
    private ?string $fotoPerfil = null;

    #[ORM\Column]
    private ?int $esAdmin = null;

    /**
     * @var Collection<int, Rutinas>
     */
    #[ORM\OneToMany(targetEntity: Rutinas::class, mappedBy: 'idCreador', cascade: ['remove'], orphanRemoval: true)]
    private Collection $rutinas;

    /**
     * @var Collection<int, Sesiones>
     */
    #[ORM\OneToMany(targetEntity: Sesiones::class, mappedBy: 'idUsuario', cascade: ['remove'], orphanRemoval: true)]
    private Collection $sesiones;

    public function __construct()
    {
        $this->rutinas = new ArrayCollection();
        $this->sesiones = new ArrayCollection();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getNombreUsuario(): ?string
    {
        return $this->nombreUsuario;
    }

    public function setNombreUsuario(string $nombreUsuario): static
    {
        $this->nombreUsuario = $nombreUsuario;

        return $this;
    }

    public function getEmail(): ?string
    {
        return $this->email;
    }

    public function setEmail(string $email): static
    {
        $this->email = $email;

        return $this;
    }

    public function getPassword(): ?string
    {
        return $this->password;
    }

    public function setPassword(string $password): static
    {
        $this->password = $password;

        return $this;
    }

    public function getFechaRegistro(): ?\DateTime
    {
        return $this->fechaRegistro;
    }

    public function setFechaRegistro(\DateTime $fechaRegistro): static
    {
        $this->fechaRegistro = $fechaRegistro;

        return $this;
    }

    public function getBiografia(): ?string
    {
        return $this->biografia;
    }

    public function setBiografia(?string $biografia): static
    {
        $this->biografia = $biografia;

        return $this;
    }

    public function getFotoPerfil(): ?string
    {
        return $this->fotoPerfil;
    }

    public function setFotoPerfil(?string $fotoPerfil): static
    {
        $this->fotoPerfil = $fotoPerfil;

        return $this;
    }

    public function getEsAdmin(): ?int
    {
        return $this->esAdmin;
    }

    public function setEsAdmin(int $esAdmin): static
    {
        $this->esAdmin = $esAdmin;

        return $this;
    }

    /**
     * @return Collection<int, Rutinas>
     */
    public function getRutinas(): Collection
    {
        return $this->rutinas;
    }

    public function addRutina(Rutinas $rutina): static
    {
        if (!$this->rutinas->contains($rutina)) {
            $this->rutinas->add($rutina);
            $rutina->setIdCreador($this);
        }

        return $this;
    }

    public function removeRutina(Rutinas $rutina): static
    {
        if ($this->rutinas->removeElement($rutina)) {
            // set the owning side to null (unless already changed)
            if ($rutina->getIdCreador() === $this) {
                $rutina->setIdCreador(null);
            }
        }

        return $this;
    }

    /**
     * @return Collection<int, Sesiones>
     */
    public function getSesiones(): Collection
    {
        return $this->sesiones;
    }

    public function addSesione(Sesiones $sesione): static
    {
        if (!$this->sesiones->contains($sesione)) {
            $this->sesiones->add($sesione);
            $sesione->setIdUsuario($this);
        }

        return $this;
    }

    public function removeSesione(Sesiones $sesione): static
    {
        if ($this->sesiones->removeElement($sesione)) {
            // set the owning side to null (unless already changed)
            if ($sesione->getIdUsuario() === $this) {
                $sesione->setIdUsuario(null);
            }
        }

        return $this;
    }
    public function getUserIdentifier(): string
    {
        return (string) $this->email;
    }

    public function getRoles(): array
    {
        $roles = [];
        // Si es_admin es 1, le damos el rol de ADMIN de Symfony
        if ($this->esAdmin === 1) {
            $roles[] = 'ROLE_ADMIN';
        }
        $roles[] = 'ROLE_USER';

        return array_unique($roles);
    }

    public function eraseCredentials(): void
    {
        // Si guardas datos temporales sensibles, bórralos aquí
    }
}
