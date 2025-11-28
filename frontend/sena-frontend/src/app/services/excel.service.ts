@Injectable({
  providedIn: 'root'
})
export class ExcelService {

  private API_URL = 'http://localhost:8000/usuarios';

  constructor(private http: HttpClient) {}

  uploadExcel(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post(`${this.API_URL}/importar-excel`, formData);
  }
}
