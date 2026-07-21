import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AppSettingsService {

  constructor() { }

  // konkretni hodnota podle konfigurace buildu, viz src/environments/ a angular.json (fileReplacements)
  adminApiBaseUrl = environment.adminApiBaseUrl;
}
