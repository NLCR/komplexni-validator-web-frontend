import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent implements OnInit {

  constructor(private userService: UserService, private router: Router) { }

  ngOnInit(): void {
  }

  getThumbnail() {
    return this.userService?.getSocialUser().photoUrl;
  }

  isThumbnailAvailable() {
    return this.userService?.getSocialUser();
  }

  isAdmin() {
    return this.userService.isLoggedIn() && this.userService.isAdmin();
  }

  isLoggedIn() {
    return this.userService.isLoggedIn();
  }

  /** Přehled validací a detail validace; formulář nové validace (/validations/package/new) má vlastní položku. */
  isValidationsActive() {
    const path = this.router.url.split('?')[0].split('#')[0];
    return path === '/validations/package' || (path.startsWith('/validations/package/') && path !== '/validations/package/new');
  }

}
