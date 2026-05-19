<?php

namespace App\Controller;

use App\Repository\UsuariosRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

/**
 * @description Controlador personalizado para gestionar el inicio de sesión lógico sin JWT.
 */
class LoginController extends AbstractController
{
    /**
     * @description Recibe las credenciales, verifica el hash y devuelve los datos del usuario.
     * @param Request $request La petición HTTP enviada desde Angular.
     * @param UsuariosRepository $usuariosRepository Repositorio para buscar al usuario por email.
     * @param UserPasswordHasherInterface $passwordHasher Servicio para comparar contraseñas encriptadas.
     * @return JsonResponse Resultado de la validación.
     */
    #[Route('/api/login_simple', name: 'api_login_simple', methods: ['POST'])]
    public function login(
        Request $request,
        UsuariosRepository $usuariosRepository,
        UserPasswordHasherInterface $passwordHasher
    ): JsonResponse {
        //Coge los datos de Angular
        $data = json_decode($request->getContent(), true);
        $email = $data['email'] ?? null;
        $password = $data['password'] ?? null;

        if (!$email || !$password) {
            return new JsonResponse(['error' => 'Email y contraseña son obligatorios'], 400);
        }

        // Busca si el usuario existe
        $usuario = $usuariosRepository->findOneBy(['email' => $email]);

        if (!$usuario) {
            // si el usuario no existe devuelve error
            return new JsonResponse(['error' => 'Credenciales inválidas'], 401);
        }

        // 3. compara contraseña
        if (!$passwordHasher->isPasswordValid($usuario, $password)) {
            return new JsonResponse(['error' => 'Credenciales inválidas'], 401);
        }

        // 4. Si todo es correcto, se devuelve a angular
        return new JsonResponse([
            'status' => 'ok',
            'id' => $usuario->getId(),
            'iri' => '/api/usuarios/' . $usuario->getId(),
            'nombreUsuario' => $usuario->getNombreUsuario()
        ], 200);
    }
}