<?php

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProcessorInterface;
use App\Entity\Usuarios;
use Symfony\Component\DependencyInjection\Attribute\Autowire; // <-- IMPORTANTE
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

/**
 * @description Procesador de estado personalizado para la entidad Usuarios.
 * Intercepta la creación o actualización de un usuario para hashear su contraseña antes de guardarla.
 */
class UserPasswordHasherProcessor implements ProcessorInterface
{
    /**
     * @param ProcessorInterface $persistProcessor El procesador original de Doctrine.
     * @param UserPasswordHasherInterface $passwordHasher Servicio de encriptación de Symfony.
     */
    public function __construct(
        #[Autowire(service: 'api_platform.doctrine.orm.state.persist_processor')] // IMPORTANTE
        private ProcessorInterface $persistProcessor,
        private UserPasswordHasherInterface $passwordHasher
    ) {}

    /**
     * @description Ejecuta la lógica de intercepción.
     */    public function process(mixed $data, Operation $operation, array $uriVariables = [], array $context = [])
    {
        // Solo actuamos si el dato que llega es un Usuario y tiene una contraseña asignada
        if ($data instanceof Usuarios && $data->getPassword()) {

            //encriptacion de constraseña
            $hashedPassword = $this->passwordHasher->hashPassword($data, $data->getPassword());
            $data->setPassword($hashedPassword);

            //fecha de registro
            if (!$data->getFechaRegistro()) {
                $data->setFechaRegistro(new \DateTime());
            }

            // no admin por defecto
            if ($data->getEsAdmin() === null) {
                $data->setEsAdmin(0);
            }
        }

        //Se manda a doctrine para que lo guarde
        return $this->persistProcessor->process($data, $operation, $uriVariables, $context);
    }
}