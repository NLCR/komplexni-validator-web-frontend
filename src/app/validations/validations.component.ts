import { Component, Injectable, OnDestroy, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { BackendService } from '../services/backend.service';
import { MatPaginatorIntl, MatPaginatorModule } from '@angular/material/paginator';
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
  previousPageLabel = 'Predchozí stránka';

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
        switchMap(() => this.backend.getValidations().pipe(catchError(() => EMPTY)))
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
    this.validations = result;
    this.validationsInTable = this.extractSubarray(result, this.paginatorPageIndex, this.paginatorPageSize);
  }

  stateClass(state: string): string {
    switch (state) {
      case 'FINISHED':
        return 'app-state-success';
      case 'ERROR':
        return 'app-state-error';
      case 'CANCELED':
        return 'app-state-canceled';
      case 'EXTRACTING':
      case 'EXECUTING':
        return 'app-state-running';
      case 'READY_FOR_EXTRACTION':
      case 'TO_BE_EXTRACTED':
      case 'READY_FOR_EXECUTION':
      case 'TO_BE_EXECUTED':
        return 'app-state-waiting';
      default: //archivace, mazani
        return 'app-state-other';
    }
  }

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
