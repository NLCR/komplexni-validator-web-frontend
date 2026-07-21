import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree } from '@angular/router';
import { SocialAuthService, SocialUser } from '@abacritt/angularx-social-login';
import { Observable, map, tap } from 'rxjs';
import { UserService } from './user.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuardService implements CanActivate {

  constructor(private router: Router,
    private socialAuthService: SocialAuthService,
    private userService: UserService
  ) { }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    //console.log('AuthGuardService: canActivate()');
    //console.log(route);
    const path = route.routeConfig?.path;
    const pathParams = route.params;
    //console.log(path);

    if (this.userService.isAdmin()) {
      return true;
    }

    let allowed: boolean;
    if (this.userService.isLoggedIn()) {
      allowed = path == 'about' || path == 'user' || path == 'validations/xml' || path == 'validations/package' || path == 'validations/package/new' || path == 'validations/package/:id';
    } else {
      allowed = path == 'about';
    }
    return allowed ? true : this.router.parseUrl('/about');

    // return this.socialAuthService.authState.pipe(
    //   map((socialUser: SocialUser) => !!socialUser),
    //   tap((isLoggedIn: boolean) => {
    //     if (!isLoggedIn) {
    //       //console.log('not logged in');
    //       this.router.navigate(['user']);
    //       console.log('AuthGuardService: NOT logged in')
    //     } else {
    //       console.log('AuthGuardService: logged in');
    //     }
    //   })
    // );
  }
}
