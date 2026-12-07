import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { BackendService } from 'src/app/services/backend.service';
import { UserService } from 'src/app/services/user.service';
import { dmfTypeGroups, dmfVersionLabel, dmfVersionNumber, dmfVersionsOf } from 'src/app/dmf-catalog';
import { uploadErrorReason } from 'src/app/upload-error';

@Component({
  selector: 'app-new-validation',
  templateUrl: './validation-package-new.component.html',
  styleUrls: ['./validation-package-new.component.scss']
})
export class ValidationPackageNewComponent implements OnInit {

  constructor(private backend: BackendService, private router: Router, private snackBar: MatSnackBar, private userService: UserService) { }

  waitingForBackend = false;

  maxPackageSizeMB = 0;

  fileSelected: File | undefined;
  note = '';
  dmfType: string | undefined = undefined
  dmfPreferedVersion: string | undefined = undefined;
  dmfForcedVersion: string | undefined = undefined;

  dmfTypeGroups = dmfTypeGroups();

  @ViewChild('fileUpload') fileInput?: ElementRef<HTMLInputElement>;

  myValidationsActive = 0;
  myValidationsInactive = 0;
  myMaxActive = 0;
  myMaxInactive = 0;

  userQuotasReached = false;
  userUnverifiedMaxActiveJobs = 0;
  userUnverifiedMaxInactiveJobs = 0;
  userVerifiedMaxActiveJobs = 0;
  userVerifiedMaxInactiveJobs = 0;

  iAmAdmin = false;
  iAmVerified = false;

  // kvóty nebo počty validací se nepodařilo načíst: bez nich nelze ověřit velikost souboru ani limit
  quotaLoadError = false;

  ngOnInit(): void {
    this.waitingForBackend = true;
    const loadFailed = () => {
      this.quotaLoadError = true;
      this.waitingForBackend = false;
    };
    this.backend.getQuotas().subscribe({
      next: result => {
        this.maxPackageSizeMB = result.maxUploadSizeMB;
        this.userUnverifiedMaxActiveJobs = result.userUnverifiedMaxActiveJobs;
        this.userUnverifiedMaxInactiveJobs = result.userUnverifiedMaxInactiveJobs;
        this.userVerifiedMaxActiveJobs = result.userVerifiedMaxActiveJobs;
        this.userVerifiedMaxInactiveJobs = result.userVerifiedMaxInactiveJobs;
        this.backend.getValidationCounters().subscribe({
          next: result => {
            this.processCounters(result);
            this.waitingForBackend = false;
          },
          error: loadFailed
        });
      },
      error: loadFailed
    });
  }

  schedule() {
    if (this.formIsValid()) {
      const newFormData = new FormData();
      newFormData.append("file", this.fileSelected!);
      if (this.note) {
        newFormData.append("note", this.note!);
      }
      if (this.dmfType) {
        newFormData.append("dmf-type", this.dmfType!)
      }
      if (this.dmfPreferedVersion) {
        newFormData.append("preferred-dmf-version", dmfVersionNumber(this.dmfPreferedVersion!));
      }
      if (this.dmfForcedVersion) {
        newFormData.append("forced-dmf-version", dmfVersionNumber(this.dmfForcedVersion!));
      }
      this.waitingForBackend = true;
      this.backend.createValidation(newFormData).subscribe(response => {
        this.waitingForBackend = false;
        this.cleanForm();
        const validationId = response['validation-id'];
        this.snackBar.open("Balíček byl nahrán a nová validace naplánována", "Zobrazit", { duration: 15000 }).onAction().subscribe(() => {
          this.router.navigate(['validations', 'package', validationId]);
        });
      }, error => {
        this.snackBar.open("Balíček se nepodařilo nahrát: " + uploadErrorReason(error?.status, error?.error), "Zavřít")
        this.waitingForBackend = false;
      })
    }
  }

  test() {
    this.backend.getValidationCounters().subscribe(result => {
      console.log(result);
    });
  }

  cleanForm() {
    this.fileSelected = undefined;
    if (this.fileInput) {
      this.fileInput.nativeElement.value = ''; // jinak by znovu vybraný stejný soubor nevyvolal událost change
    }
    this.note = '';
    this.dmfType = undefined;
    this.dmfPreferedVersion = undefined;
    this.dmfForcedVersion = undefined;
  }

  packageTooBig() {
    return this.fileSelected && this.getPackageSizeMB()! > this.maxPackageSizeMB;
  }

  getPackageSizeMB() {
    if (this.fileSelected) {
      return Math.round(this.fileSelected.size / 1024 / 1024);
    } else {
      return undefined;
    }
  }

  formIsValid() {
    return this.fileSelected && !this.packageTooBig() && !this.quotaLoadError;
  }

  onFileSelected(event: any) {
    const file: File = event.target.files[0];
    this.fileSelected = file;
  }

  onDmfTypeSelected(event: any) {
    this.dmfType = event.value;
    this.dmfPreferedVersion = undefined;
    this.dmfForcedVersion = undefined;
    //this.logDmfParams();
  }

  onDmfPreferredVersionSelected(event: any) {
    this.dmfPreferedVersion = event.value;
    //this.logDmfParams();
  }

  onDmfForcedVersionSelected(event: any) {
    this.dmfForcedVersion = event.value;
    this.dmfPreferedVersion = undefined;
    //this.logDmfParams();
  }

  logDmfParams() {
    console.log(this.dmfType);
    console.log(this.dmfForcedVersion);
    console.log(this.dmfPreferedVersion);
  }

  versionLabel(version: string) {
    return dmfVersionLabel(this.dmfType, version);
  }

  getAvailableDmfVersions() {
    return dmfVersionsOf(this.dmfType);
  }

  processCounters(counters: any) {
    //console.log(counters);
    this.myValidationsActive = counters.byActivity.active;
    this.myValidationsInactive = counters.byActivity.inactive;

    //console.log(this.myValidationsActive);
    //console.log(this.myValidationsInactive);

    if (this.userService.isAdmin()) {
      this.iAmAdmin = true;
      //nothing, can run as many quotas as possible
    } else if (this.userService.isVerified()) {
      this.iAmVerified = true;
      this.myMaxActive = this.userVerifiedMaxActiveJobs;
      this.myMaxInactive = this.userVerifiedMaxInactiveJobs;
      if (this.myValidationsActive >= this.userVerifiedMaxActiveJobs) {
        this.userQuotasReached = true;
      }
      if (this.myValidationsInactive >= this.userVerifiedMaxInactiveJobs) {
        this.userQuotasReached = true;
      }
    } else {
      this.myMaxActive = this.userUnverifiedMaxActiveJobs;
      this.myMaxInactive = this.userUnverifiedMaxInactiveJobs;
      if (this.myValidationsActive >= this.userUnverifiedMaxActiveJobs) {
        this.userQuotasReached = true;
      }
      if (this.myValidationsInactive >= this.userUnverifiedMaxInactiveJobs) {
        this.userQuotasReached = true;
      }
    }
  }

}
