import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { forkJoin, map, of, switchMap } from 'rxjs';
import { API_BASE_URL } from '../../../core/config/api.config';
import { Deck, DeckDetail, DeckInput } from '../../../core/http/api.models';
import { GroupsService } from '../../groups/data-access/groups.service';

@Injectable({ providedIn: 'root' })
export class DecksService {
  private http = inject(HttpClient);
  private groups = inject(GroupsService);
  byGroup(groupId: string) { return this.http.get<Deck[]>(`${API_BASE_URL}/groups/${groupId}/decks`); }
  // The API exposes decks only within a group.
  all() { return this.groups.list().pipe(switchMap(groups => {
    const populated = groups.filter(group => group.deckCount > 0);
    return populated.length ? forkJoin(populated.map(group => this.byGroup(group.id))).pipe(map(lists => lists.flat())) : of([] as Deck[]);
  })); }
  get(id: string) { return this.http.get<DeckDetail>(`${API_BASE_URL}/decks/${id}`); }
  create(groupId: string, input: DeckInput) { return this.http.post<Deck>(`${API_BASE_URL}/groups/${groupId}/decks`, input); }
  update(id: string, input: DeckInput) { return this.http.put<DeckDetail>(`${API_BASE_URL}/decks/${id}`, input); }
  delete(id: string) { return this.http.delete<void>(`${API_BASE_URL}/decks/${id}`); }
}
