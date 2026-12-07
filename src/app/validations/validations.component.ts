import { Component, Injectable, OnDestroy, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { BackendService } from '../services/backend.service';
import { MatPaginatorIntl, MatPaginatorModule } from '@angular/material/paginator';
import { dmfTypeLabel } from '../dmf-catalog';
import { validationStateClass, validationStateLabel } from '../validation-state';
import { EMPTY, Subject, Subscription, catchError, interval, startWith, switchMap } from 'rxjs';

@Injectable()
export class MyCustomPaginatorIntl implements MatPaginatorIntl {
  changes = new Subject<void>();

  // For internationalization, the `$localize` function from
  // the `@angular/localize` package can be used.
  firstPageLabel = `První stránka`;
  itemsPerPageLabel = `Validací na stránku:`;
  lastPageLabel = `Poslední stránka`;

  // You can set labels to an arbitrary string too, or dynamically compute
  // it through other third-party internationalization libraries.
  nextPageLabel = 'Další stránka';
  previousPageLabel = 'Předchozí stránka';

  getRangeLabel(page: number, pageSize: number, length: number): string {
    if (length === 0) {
      return `Stránka 1 z 1`;
    }
    const amountPages = Math.ceil(length / pageSize);
    return `Stránka ${page + 1} z ${amountPages}`;
  }
}

@Component({
  selector: 'app-validations',
  templateUrl: './validations.component.html',
  styleUrls: ['./validations.component.scss'],
  providers: [{ provide: MatPaginatorIntl, useClass: MyCustomPaginatorIntl }],
})
export class ValidationsComponent implements OnInit, OnDestroy {

  static readonly REFRESH_INTERVAL_MS = 10000;

  displayedColumns: string[] = ['id', 'packageName', 'dmfType', 'owner', 'state', 'packageSize', 'priority', 'tsCreated', 'tsEnded', 'note']; //poradi sloupcu v tabulce

  validations: [] = [];
  validationsInTable = []

  paginatorLength = 50;
  paginatorPageSize = 20;
  paginatorPageIndex = 0;

  private refreshSubscription?: Subscription;

  // stav načítání pro hlášku pod tabulkou: dokud nepřijde první odpověď, prázdná tabulka neznamená „žádné validace“
  loaded = false;
  loadError = false;

  handlePageEvent(event: any) {
    this.paginatorPageIndex = event.pageIndex;
    this.paginatorPageSize = event.pageSize;
    this.validationsInTable = this.extractSubarray(this.validations, event.pageIndex, event.pageSize);
  }

  extractSubarray(dataArray: [], pageIndex: number, pageSize: number) {
    const startIndex = pageIndex * pageSize;
    const endIndex = startIndex + pageSize;
    return dataArray.slice(startIndex, endIndex);
  }

  constructor(private backend: BackendService, private router: Router) { }

  ngOnInit(): void {
    // pravidelny refresh, aby byly videt zmeny stavu validaci
    this.refreshSubscription = interval(ValidationsComponent.REFRESH_INTERVAL_MS)
      .pipe(
        startWith(0),
        switchMap(() => this.backend.getValidations().pipe(catchError(() => {
          this.loadError = true;
          return EMPTY;
        })))
      )
      .subscribe(result => {
        this.applyValidations(result);
      });
  }

  ngOnDestroy(): void {
    this.refreshSubscription?.unsubscribe();
  }

  loadValidations() {
    this.backend.getValidations().subscribe(result => {
      this.applyValidations(result);
    })
  }

  private applyValidations(result: any) {
    this.loaded = true;
    this.loadError = false;
    this.validations = result;
    this.validationsInTable = this.extractSubarray(result, this.paginatorPageIndex, this.paginatorPageSize);
  }

  stateClass = validationStateClass;
  stateLabel = validationStateLabel;
  typeLabel = dmfTypeLabel;

  reloadValidations() {
    this.loadValidations();
  }

  routeToNewValidationForm() {
    this.router.navigate(['/', 'validations', 'package', 'new']);
  }

  routeToValidation(id: string) {
    this.router.navigate(['/', 'validations', 'package', id]);
  }

  cancelValidation(validation: any) {
    this.backend.cancelValidation(validation.id).subscribe(result => {
      this.loadValidations();
    })
  }


}
