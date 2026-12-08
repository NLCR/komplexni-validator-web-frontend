import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AppSettingsService } from 'src/app/services/app-settings.service';
import { BackendService } from 'src/app/services/backend.service';
import { UserService } from 'src/app/services/user.service';
import { dmfTypeLabel } from 'src/app/dmf-catalog';
import { validationStateClass, validationStateLabel } from 'src/app/validation-state';
import { ValidationSummary, problemCountClass, problemCountText, summaryExpected, summaryOptional, verdictClass, verdictLabel } from 'src/app/validation-summary';

@Component({
  selector: 'app-validation',
  templateUrl: './validation-package.component.html',
  styleUrls: ['./validation-package.component.scss']
})
export class ValidationPackageComponent implements OnInit {

  id = "";
  validation = undefined;
  // chyba načtení validace: 'not-found' (HTTP 404), 'no-access' (HTTP 403, přihlášený uživatel není vlastník ani
  // správce), 'session-expired' (HTTP 401, interceptor zároveň odhlásí), 'other'
  loadError: 'not-found' | 'no-access' | 'session-expired' | 'other' | undefined = undefined;

  stateClass = validationStateClass;
  stateLabel = validationStateLabel;
  typeLabel = dmfTypeLabel;

  // výsledek validace ze souhrnu protokolu XML: 'loaded', 'unavailable' (protokol není, HTTP 404), 'error'
  summary: ValidationSummary | undefined = undefined;
  summaryState: 'loading' | 'loaded' | 'unavailable' | 'error' | undefined = undefined;
  verdictLabel = verdictLabel;
  verdictClass = verdictClass;
  countText = problemCountText;
  countClass = problemCountClass;
  readonly levels: ('ERROR' | 'WARNING' | 'INFO')[] = ['ERROR', 'WARNING', 'INFO'];

  extractionLogExists = false;
  clamavLogExists = false;
  executionLogExists = false;
  validationLogTxtExists = false;
  validationLogXmlExists = false;

  constructor(private backend: BackendService, private router: Router, private route: ActivatedRoute, private appSettings: AppSettingsService, private http: HttpClient, private userService: UserService) { }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.id = params['id'];
      // jiná validace (změna :id bez opuštění stránky): data předchozí se nesmí ukazovat, než se načte nová
      this.resetLoadedData();
      this.loadValidation(this.id);
    });
  }

  private resetLoadedData() {
    this.validation = undefined;
    this.loadError = undefined;
    this.summary = undefined;
    this.summaryState = undefined;
    this.extractionLogExists = false;
    this.clamavLogExists = false;
    this.executionLogExists = false;
    this.validationLogTxtExists = false;
    this.validationLogXmlExists = false;
  }

  loadValidation(id: string) {
    // odpověď pro validaci, ze které se mezitím přešlo jinam, se zahodí
    const current = () => id === this.id;
    this.backend.getValidation(id).subscribe({
      next: result => {
        if (!current()) return;
        this.loadError = undefined;
        this.validation = result;
        this.loadSummary(id, result?.state);
      },
      error: err => {
        if (!current()) return;
        this.loadError = err?.status === 404 ? 'not-found' : err?.status === 403 ? 'no-access' : err?.status === 401 ? 'session-expired' : 'other';
      }
    })
    // log, který neexistuje, není chyba: HEAD vrátí 404 a tlačítko se prostě nenabídne
    const none = () => { };
    this.backend.checkExtractionLogExists(id).subscribe({ next: () => { if (current()) this.extractionLogExists = true; }, error: none });
    this.backend.checkClamavLogExists(id).subscribe({ next: () => { if (current()) this.clamavLogExists = true; }, error: none });
    this.backend.checkExecutionLogExists(id).subscribe({ next: () => { if (current()) this.executionLogExists = true; }, error: none });
    this.backend.checkValidationLogTxtExists(id).subscribe({ next: () => { if (current()) this.validationLogTxtExists = true; }, error: none });
    this.backend.checkValidationLogXmlExists(id).subscribe({ next: () => { if (current()) this.validationLogXmlExists = true; }, error: none });
  }

  // souhrn se načte jednou, až je validace ve stavu, kdy protokol existuje (opakované načtení detailu ho nemění);
  // po chybě serveru se při dalším načtení detailu zkusí znovu
  private loadSummary(id: string, state: string | undefined) {
    if (!summaryExpected(state) || (this.summaryState && this.summaryState !== 'error')) return;
    this.summaryState = 'loading';
    this.backend.getValidationSummary(id).subscribe({
      next: result => {
        if (id !== this.id) return;
        this.summary = result;
        this.summaryState = (result?.verdict || result?.problems) ? 'loaded' : 'unavailable';
      },
      error: err => {
        if (id !== this.id) return;
        this.summaryState = err?.status === 404 ? 'unavailable' : 'error';
      }
    });
  }

  // karta s výsledkem; ve stavu chyba jen když se souhrn opravdu načetl (protokol tam být nemusí)
  showSummary() {
    const state = this.validation?.['state'];
    if (summaryOptional(state)) return this.summaryState === 'loaded';
    return summaryExpected(state);
  }

  extractionLogAvailable() {
    if (!this.validation || !this.extractionLogExists) return false;
    switch (this.validation['state']) {
      case 'READY_FOR_EXECUTION':
      case 'TO_BE_EXECUTED':
      case 'EXECUTING':
      case 'FINISHED':
      case 'ERROR': //nekdy muze byt prazdny, pokud error nastal treba pri rozbalovani
      case 'TO_BE_ARCHIVED':
      case 'ARCHIVING':
      case 'ARCHIVED':
        return true;
      default:
        return false;
    }
  }

  clamavLogAvailable() {
    if (!this.validation || !this.clamavLogExists) return false;
    switch (this.validation['state']) {
      case 'READY_FOR_EXECUTION':
      case 'TO_BE_EXECUTED':
      case 'EXECUTING':
      case 'FINISHED':
      case 'ERROR': //nekdy muze byt prazdny, pokud error nastal treba pri rozbalovani
      case 'TO_BE_ARCHIVED':
      case 'ARCHIVING':
      case 'ARCHIVED':
        return true;
      default:
        return false;
    }
  }

  executionLogAvailable() {
    if (!this.validation || !this.executionLogExists) return false;
    switch (this.validation['state']) {
      case 'FINISHED':
      case 'ERROR': //nekdy muze byt prazdny, pokud error nastal treba pri rozbalovani
      case 'TO_BE_ARCHIVED':
      case 'ARCHIVING':
      case 'ARCHIVED':
        return true;
      default:
        return false;
    }
  }

  validationLogTxtAvailable() {
    if (!this.validation || !this.validationLogTxtExists) return false;
    switch (this.validation['state']) {
      case 'FINISHED':
      case 'ERROR': //nekdy muze byt prazdny, pokud error nastal treba pri rozbalovani
      case 'TO_BE_ARCHIVED':
      case 'ARCHIVING':
      case 'ARCHIVED':
        return true;
      default:
        return false;
    }
  }

  validationLogXmlAvailable() {
    if (!this.validation || !this.validationLogXmlExists) return false;
    switch (this.validation['state']) {
      case 'FINISHED':
      case 'ERROR': //protokol vznikne i u balicku, u ktereho validator neurcil typ a verzi DMF; jinak chybi
      case 'TO_BE_ARCHIVED':
      case 'ARCHIVING':
      case 'ARCHIVED':
        return true;
      default:
        return false;
    }
  }

  downloadExtractionLogTxt() {
    //console.log(this.validation);
    const packageName = this.validation!['packageName'];
    const validationId = this.validation!['id'];
    const url = this.backend.getExtractionLogUrl(validationId)
    this.downloadFile(url).subscribe((response: Blob) => {
      const blob = new Blob([response], { type: 'text/plain' });
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `extraction_${packageName}_${validationId}_log.txt`
      link.click();
      URL.revokeObjectURL(downloadUrl);
    });
  }

  downloadExecutionLogTxt() {
    const packageName = this.validation!['packageName'];
    const validationId = this.validation!['id'];
    const url = this.backend.getExecutionLogUrl(validationId)
    this.downloadFile(url).subscribe((response: Blob) => {
      const blob = new Blob([response], { type: 'text/plain' });
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `execution_${packageName}_${validationId}_log.txt`
      link.click();
      URL.revokeObjectURL(downloadUrl);
    });
  }

  downloadClamavLogTxt() {
    //console.log(this.validation);
    const packageName = this.validation!['packageName'];
    const validationId = this.validation!['id'];
    const url = this.backend.getClamavLogUrl(validationId)
    this.downloadFile(url).subscribe((response: Blob) => {
      const blob = new Blob([response], { type: 'text/plain' });
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `clamav_${packageName}_${validationId}_log.txt`
      link.click();
      URL.revokeObjectURL(downloadUrl);
    });
  }

  downloadValidationLogTxt() {
    //console.log(this.validation);
    const packageName = this.validation!['packageName'];
    const validationId = this.validation!['id'];
    const url = this.backend.getValidationLogTxtUrl(validationId)
    this.downloadFile(url).subscribe((response: Blob) => {
      const blob = new Blob([response], { type: 'text/plain' });
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `validation_${packageName}_${validationId}_log.txt`
      link.click();
      URL.revokeObjectURL(downloadUrl);
    });
  }

  downloadValidationLogXml() {
    //console.log(this.validation);
    const packageName = this.validation!['packageName'];
    const validationId = this.validation!['id'];
    const url = this.backend.getValidationLogXmlUrl(validationId)
    this.downloadFile(url).subscribe((response: Blob) => {
      const blob = new Blob([response], { type: 'application/xml' });
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `validation_${packageName}_${validationId}_log.xml`
      link.click();
      URL.revokeObjectURL(downloadUrl);
    });
  }

  downloadFile(url: string) {
    return this.http.get(url, { responseType: 'blob' });
  }

  canChangePriority() {
    if (!this.userService.isAdmin() || !this.validation) return false;
    switch (this.validation!['state']) {
      case 'DELETED':
        return false;
      default:
        return true;
    }
  }

  increasePriority() {
    const newPriority = this.validation!['priority'] - 1;
    this.backend.setValidationPriority(this.validation!['id'], newPriority).subscribe(result => {
      const validation = this.validation;
      this.loadValidation(this.validation!['id']);
    });
  }

  decreasePriority() {
    const newPriority = this.validation!['priority'] + 1;
    this.backend.setValidationPriority(this.validation!['id'], newPriority).subscribe(result => {
      const validation = this.validation;
      this.loadValidation(this.validation!['id']);
    });
  }

  canBeCanceled() {
    if (!this.validation) return false;
    if (this.userService.isAdmin() || this.userService.getBackendUser()?.id == this.validation['ownerId']) {
      switch (this.validation!['state']) {
        case 'READY_FOR_EXTRACTION':
        case 'READY_FOR_EXECUTION':
          return true;
        default:
          return false;
      }
    } else {
      return false;
    }
  }

  cancelValidation() {
    this.backend.cancelValidation(this.id).subscribe(result => {
      this.loadValidation(this.id);
    })
  }

}
