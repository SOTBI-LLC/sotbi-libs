import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { InsuranceAttachment, UploadResult } from '@sotbi/models';
import type { Observable } from 'rxjs';
import { CommonService } from './common.service';

@Injectable({
  providedIn: 'root',
})
export class InsuranceAttachmentService extends CommonService<InsuranceAttachment> {
  protected override readonly http: HttpClient;

  public override readonly path = '/api/insurance-attachments';
  constructor() {
    const http = inject(HttpClient);

    super(http);
    this.http = http;
  }

  public deleteFile(file: string, debtorId?: number): Observable<void> {
    return this.http.delete<void>(this.uploadPath(debtorId), {
      body: { file },
    });
  }

  public upload(
    formData: FormData,
    debtorId?: number,
  ): Observable<UploadResult[]> {
    return this.http.post<UploadResult[]>(this.uploadPath(debtorId), formData);
  }

  private uploadPath(debtorId?: number): string {
    return debtorId
      ? `/api/debtors/${debtorId}/insurance-uploads`
      : '/api/upload/insurance';
  }

  public downloadAll(id: number): Observable<Blob> {
    return this.http.get(`/api/insurance-attachments/${id}/download`, {
      responseType: 'blob',
    });
  }
}
