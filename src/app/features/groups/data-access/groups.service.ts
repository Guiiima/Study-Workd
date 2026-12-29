import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '../../../core/config/api.config';
import { Group, GroupDetail, GroupInput } from '../../../core/http/api.models';

@Injectable({ providedIn: 'root' })
export class GroupsService {
  private http = inject(HttpClient);
  list() { return this.http.get<Group[]>(`${API_BASE_URL}/groups`); }
  get(id: string) { return this.http.get<GroupDetail>(`${API_BASE_URL}/groups/${id}`); }
  create(input: GroupInput) { return this.http.post<Group>(`${API_BASE_URL}/groups`, input); }
  update(id: string, input: GroupInput) { return this.http.put<Group>(`${API_BASE_URL}/groups/${id}`, input); }
  delete(id: string) { return this.http.delete<void>(`${API_BASE_URL}/groups/${id}`); }
}
