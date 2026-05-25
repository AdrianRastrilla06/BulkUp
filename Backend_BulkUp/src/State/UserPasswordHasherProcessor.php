<?php

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProcessorInterface;
use App\Entity\Usuarios;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\DependencyInjection\Attribute\Autowire;

/**
 * @description Intercepta la creación de usuarios para encriptar la contraseña antes de guardarla.
 */
class UserPasswordHasherProcessor implements ProcessorInterface
{
public function __construct(
        #[Autowire(service: 'api_platform.doctrine.orm.state.persist_processor')]
        private ProcessorInterface $persistProcessor,
        private UserPasswordHasherInterface $passwordHasher
    ) {
    }

    public function process(mixed $data, Operation $operation, array $uriVariables = [], array $context = []): mixed
    {
        if ($data instanceof Usuarios && $data->getPassword()) {

            // encriptado
            $hashedPassword = $this->passwordHasher->hashPassword(
                $data,
                $data->getPassword()
            );

            // se sobreescribe la contraseña con el hash
            $data->setPassword($hashedPassword);
        }
        return $this->persistProcessor->process($data, $operation, $uriVariables, $context);
    }
}