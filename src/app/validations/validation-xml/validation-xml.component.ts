import { Component } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { BackendService } from 'src/app/services/backend.service';
import { UserService } from 'src/app/services/user.service';
import { dmfTypeGroups, dmfVersionLabel, dmfVersionsOf, dmfProfileIdsOf } from 'src/app/dmf-catalog';
import { uploadErrorReason } from 'src/app/upload-error';

@Component({
  selector: 'app-validation-xml',
  templateUrl: './validation-xml.component.html',
  styleUrls: ['./validation-xml.component.scss']
})
export class ValidationXmlComponent {

  constructor(private backend: BackendService, private router: Router, private snackBar: MatSnackBar, private userService: UserService) { }

  waitingForBackend = false;

  maxPackageSizeMB = 10;//HARDCODED

  fileSelected: File | undefined;

  dmfTypeGroups = dmfTypeGroups();

  dmfPartialType: string | undefined = undefined
  dmfPartialVersion: string | undefined = undefined;
  dmfPartialProfileType: string | undefined = undefined;

  validationResult: string[] | undefined = undefined;

  ngOnInit(): void {
    // this.validationResult = [
    //   "Validating against profile periodical_1.7:biblio:dc:internalpart_picture_aacr2 file /tmp/4bf1636e-1590-4ffe-8d1e-337815242274-input.xml",
    //   "ERROR: /oai_dc:dc: nenalezen očekávaný povinný element 'dc:title': Očekáván povinný element dc:title obsahující název, podnázev, nebo číslo obrazu.",
    //   "ERROR: /oai_dc:dc: nenalezen očekávaný povinný element 'dc:type[text() = 'model:internalpart']': Očekáván povinný element dc:type obsahující text 'model:internalpart'.",
    //   "WARNING: /oai_dc:dc: nalezen neočekávaný element 'dc:source' ",
    //   "WARNING: /oai_dc:dc: nalezen neočekávaný element 'dc:source' ",
    //   "WARNING: /oai_dc:dc: nalezen neočekávaný element 'dc:language' ",
    //   "WARNING: /oai_dc:dc: nalezen neočekávaný element 'dc:date' ",
    //   "WARNING: /oai_dc:dc: nalezen neočekávaný element 'dc:publisher' ",
    //   "WARNING: /oai_dc:dc: nalezen neočekávaný element 'dc:type' ",
    //   "INFO: /oai_dc:dc: toto je info zpráva",
    //   "INFO: /oai_dc:dc:další info zpráva",
    // ];
  }

  validate() {
    if (this.formIsValid()) {
      const newFormData = new FormData();
      newFormData.append("file", this.fileSelected!);
      newFormData.append("metadata-profile-id", this.dmfPartialVersion + ":" + this.dmfPartialProfileType);
      //console.log(newFormData);
      this.waitingForBackend = true;
      this.validationResult = undefined;
      this.backend.createPartialValidation(newFormData).subscribe(response => {
        this.waitingForBackend = false;
        this.validationResult = response.messages;
        // this.cleanForm();
        this.snackBar.open("Validace byla dokončena", "Zavřít", { duration: 3000 });
      }, error => {
        this.snackBar.open("XML se nepodařilo zvalidovat: " + uploadErrorReason(error?.status, error?.error), "Zavřít", { duration: 10000 })
        this.waitingForBackend = false;
      })
    }
  }

  cleanForm() {
    this.fileSelected = undefined;
    this.dmfPartialType = undefined;
    this.dmfPartialVersion = undefined;
    this.dmfPartialProfileType = undefined;
  }

  formIsValid() {
    return this.fileSelected && this.dmfPartialType && this.dmfPartialVersion && this.dmfPartialProfileType && !this.packageTooBig();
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

  onPartialDmfTypeSelected(event: any) {
    this.dmfPartialType = event.value;
    this.dmfPartialVersion = undefined;
    this.dmfPartialProfileType = undefined;
  }

  onPartialDmfVersionSelected(event: any) {
    this.dmfPartialVersion = event.value;
    this.dmfPartialProfileType = undefined;
  }

  // jen číslo verze; hodnota volby zůstává název adresáře fDMF, ze kterého se skládá id profilu
  versionLabel(version: string) {
    return dmfVersionLabel(this.dmfPartialType, version, false);
  }

  //TODO: remove
  getAvailableDmfPartialVersions() {
    return dmfVersionsOf(this.dmfPartialType);
  }

  getAvailableDmfPartialProfileTypes() {
    return dmfProfileIdsOf(this.dmfPartialVersion);
  }

  onPartialDmfProfileTypeSelected(event: any) {
    this.dmfPartialProfileType = event.value;
    //this.logDmfParams();
  }

  onFileSelected(event: any) {
    const file: File = event.target.files[0];
    this.fileSelected = file;
  }

  getResultLinceClass(line: string): string {
    if (line.startsWith('ERROR')) {
      return 'app-page-validation-xml-new-result-line-error';
    } else if (line.startsWith('WARNING')) {
      return 'app-page-validation-xml-new-result-line-warning';
    } else if (line.startsWith('INFO')) {
      return 'app-page-validation-xml-new-result-line-info';
    }
    return '';
  }

}
