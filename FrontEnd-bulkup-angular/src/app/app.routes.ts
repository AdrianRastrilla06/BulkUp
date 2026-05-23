import { Routes } from '@angular/router';
import { Home } from './features/home/home';
import { Workouts } from './features/workouts/workouts';
import { Profile } from './features/profile/profile';
import { Exercises } from './features/exercises/exercises';
import { ExerciseList } from './features/profile/components/exercise-list/exercise-list';
import { ProfileInfo } from './features/profile/components/profile-info/profile-info';
import { ExerciseCreateComponent } from './features/profile/components/create-exercise/create-exercise';
import { ExerciseEditComponent } from './features/profile/components/exercise-edit/exercise-edit';
import { WorkoutList } from './features/workouts/features/workout-list/workout-list';
import { WorkoutCreate } from './features/workouts/features/workout-create/workout-create';
import { Landing } from './features/landing/landing';
import { Auth } from './core/auth/auth';
import { WorkoutDetail } from './features/workouts/features/workout-detail/workout-detail';
import { WorkoutActive } from './features/workouts/features/workout-active/workout-active';
import { UserList } from './features/profile/components/user-list/user-list';

export const routes: Routes = [
    //landing page
    {
        path:"bienvenida",
        component:Landing
    },
    {
        path:"login",
        component:Auth
    },

    // Ruta para la pantalla principal
    {
        path: 'inicio',
        component: Home
    },

    // Ruta para gestionar rutinas y empezar a entrenar
    {
        path: 'entrenamiento',
        component: Workouts,
        children: [
            { //Lista de rutinas
                path: '',
                component: WorkoutList
            },
            { // Formulario Crear rutina
                path: 'nuevo',
                component: WorkoutCreate
            },
            { //entrenamiento en una rutina
                path: ':id/activo',
                component: WorkoutActive
            },
            { //detalles de una rutina
                path: ':id',
                component:WorkoutDetail
            }

        ]
    },

    // Ruta para ver los datos del usuario y acceder a ajustes
    {
        path: 'perfil',
        component: Profile,
        children: [
            {
                path: '',//ruta al perfil
                component: ProfileInfo
            },
            {
                path: 'ejercicios', //ruta a los ejercicios
                component: ExerciseList
            },
            {
                path: 'usuarios', //ruta a la lista de usuarios
                component: UserList
            },
            {
                path: 'nuevo', //ruta al formulario de crear nuevo ejercicio
                component: ExerciseCreateComponent
            },
            {
                path: 'editar/:id', //ruta al formulario de EDITAR nuevo ejercicio
                component: ExerciseEditComponent
            },
        ]
    },

    // Ruta para el listado de todos los ejercicios disponibles
    {
        path: 'ejercicios',
        component: Exercises
    },

    // Redirección por defecto al abrir la aplicación
    {
        path: '',
        redirectTo: 'bienvenida',
        pathMatch: 'full'
    }
];