import { Routes } from '@angular/router';
import { AgeFormComponent } from './features/age-form/age-form.component';
import { LoginComponent } from './features/login/login.component';
import { RegisterComponent } from './features/register/register.component';
import { authGuard, loggedInGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: 'login',    component: LoginComponent,    canActivate: [loggedInGuard] },
  { path: 'register', component: RegisterComponent, canActivate: [loggedInGuard] },
  { path: '',         component: AgeFormComponent,  canActivate: [authGuard] },
  { path: '**',       redirectTo: '' }
];
