import { ChangeDetectorRef, Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize, Observable } from 'rxjs';
import Swal from 'sweetalert2';

import { AuthService } from '../../../../core/services/auth.service';
import { EditUserComponent } from './edit-user/edit-user.component';
import { CreateUserRequest, PageResponse, UpdateUserRequest, User, UserService } from '../../../../core/services/users.service';
import {CreateUserComponent} from './create-user/create-user.component';
import { CategoriesService, Category, CategoryPageResponse } from '../../../../core/services/categories.service';

@Component({
  selector: 'app-registered-users',
  standalone: true,
  imports: [CommonModule, FormsModule, EditUserComponent, CreateUserComponent],
  templateUrl: './registered-users.component.html',
  styleUrls: ['./registered-users.component.css']
})
export class RegisteredUsersComponent implements OnInit, OnDestroy {
  users: User[] = [];
  categories: Category[] = [];

  loading = false;
  hasLoadedUsers = false;
  actionLoadingId: number | null = null;
  openedMenuUserId: number | null = null;
  selectedActionUser: User | null = null;
  editingUser: User | null = null;
  editSaving = false;
  creatingUser = false;
  createSaving = false;
  actionMenuPosition = {
    top: 0,
    left: 0
  };
  errorMessage = '';
  isAdmin = false;

  currentPage = 0;
  readonly pageSize = 10;

  totalPages = 0;
  totalElements = 0;
  searchTerm = '';
  private searchTimeoutId: ReturnType<typeof setTimeout> | null = null;

  get canGoToPreviousPage(): boolean {

    return !this.loading && this.normalizePage(this.currentPage) > 0;
  }

  get canGoToNextPage(): boolean {

    if (this.loading) {
      return false;
    }

    const currentPage = this.normalizePage(this.currentPage);
    const totalPages = this.normalizeTotalPages(this.totalPages);

    if (totalPages > 0) {
      return currentPage < totalPages - 1;
    }

    return this.users.length === this.pageSize;
  }

  get displayCurrentPage(): number {

    return this.normalizeTotalPages(this.totalPages) === 0
      ? 0
      : this.normalizePage(this.currentPage) + 1;
  }

  get displayTotalPages(): number {

    return this.normalizeTotalPages(this.totalPages);
  }

  constructor(
    private readonly userService: UserService,
    private readonly categoriesService: CategoriesService,
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    this.isAdmin = this.authService.hasRole(['ADMIN']);

    if (!this.isAdmin) {
      this.router.navigate([this.authService.getDefaultRoute()]);
      return;
    }

    this.loadUsers();
    this.loadCategories();
  }

  ngOnDestroy(): void {

    if (this.searchTimeoutId) {
      clearTimeout(this.searchTimeoutId);
    }
  }

  loadUsers(page: number = this.currentPage): void {

    const requestedPage = this.normalizePage(page);

    this.loading = true;
    this.errorMessage = '';
    this.currentPage = requestedPage;

    this.userService
      .getUsers(requestedPage, this.pageSize, this.searchTerm)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({

        next: (response: PageResponse<User>) => {

          this.users = response.content;

          this.totalPages = this.normalizeTotalPages(response.page.totalPages);
          this.totalElements = this.normalizeTotalElements(response.page.totalElements);
          this.currentPage = this.normalizePage(response.page.number ?? requestedPage);
          this.hasLoadedUsers = true;
        },

        error: (error) => {

          console.error(error);
          this.errorMessage = 'Não foi possível carregar os usuários.';
          this.hasLoadedUsers = true;
        }
      });
  }

  @HostListener('document:click')
  closeOpenMenu(): void {
    this.openedMenuUserId = null;
    this.selectedActionUser = null;
  }

  @HostListener('window:scroll')
  @HostListener('window:resize')
  closeMenuOnViewportChange(): void {
    this.closeOpenMenu();
  }

  toggleMenu(
    user: User,
    event: MouseEvent
  ): void {

    event.stopPropagation();

    if (this.openedMenuUserId === user.id) {
      this.closeOpenMenu();
      return;
    }

    const button = event.currentTarget as HTMLElement;
    const rect = button.getBoundingClientRect();
    const menuWidth = 210;

    this.openedMenuUserId =
      user.id;
    this.selectedActionUser = user;
    this.actionMenuPosition = {
      top: rect.bottom + 6,
      left: Math.max(12, rect.right - menuWidth)
    };
  }

  openCreateUser(): void {
    this.closeOpenMenu();
    this.creatingUser = true;
  }

  closeCreateUser(): void {

    if (this.createSaving) {
      return;
    }

    this.creatingUser = false;
  }

  createUser(data: CreateUserRequest): void {

    this.createSaving = true;
    this.errorMessage = '';

    this.authService.register(data)
      .pipe(
        finalize(() => {
          this.createSaving = false;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: () => {

          this.creatingUser = false;

          this.loadUsers();

          this.showSuccessToast('Usuário criado com sucesso');
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Não foi possível criar o usuário.';
        }
      });
  }

  activateUser(user: User): void {

    if (user.status === 'ACTIVE') {
      return;
    }

    this.runUserAction(
      user.id,
      () => this.userService.activateUser(user.id),
      'Usuário ativado com sucesso'
    );
  }

  deactivateUser(user: User): void {

    if (user.status === 'INACTIVE') {
      return;
    }

    this.runUserAction(
      user.id,
      () => this.userService.deactivateUser(user.id),
      'Usuário desativado com sucesso'
    );
  }

  deleteUser(user: User): void {

    if (user.role === 'ADMIN') {
      return;
    }

    this.runUserAction(
      user.id,
      () => this.userService.deleteUser(user.id),
      undefined,
      true
    );
  }

  getUserInitials(user: User): string {

    return user.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((namePart) => namePart[0]?.toUpperCase())
      .join('');
  }

  formatRole(role: User['role']): string {

    return role === 'ADMIN'
      ? 'Administrador'
      : 'Usuário';
  }

  formatCategories(user: User): string {

    if (!Array.isArray(user.categories) || user.categories.length === 0) {
      return 'Sem categoria';
    }

    return user.categories
      .map((category) => category.name)
      .filter(Boolean)
      .join(', ') || 'Sem categoria';
  }

  openEditUser(user: User): void {

    this.closeOpenMenu();
    this.editingUser = user;
  }

  closeEditUser(): void {

    if (this.editSaving) {
      return;
    }

    this.editingUser = null;
  }

  saveEditedUser(data: UpdateUserRequest): void {

    if (!this.editingUser) {
      return;
    }

    this.editSaving = true;
    this.errorMessage = '';

    this.userService
      .updateUser(this.editingUser.id, data)
      .pipe(
        finalize(() => {
          this.editSaving = false;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.editingUser = null;
          this.showSuccessToast('Usuário atualizado com sucesso');
          this.loadUsers();
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Não foi possível atualizar o usuário.';
        }
      });
  }

  nextPage(): void {

    this.goToPage(this.normalizePage(this.currentPage) + 1);
  }

  previousPage(): void {

    this.goToPage(this.normalizePage(this.currentPage) - 1);
  }

  goToPage(page: number): void {

    if (this.loading) {
      return;
    }

    const safePage = this.normalizePage(page);
    const totalPages = this.normalizeTotalPages(this.totalPages);

    if (totalPages > 0 && safePage > totalPages - 1) {
      return;
    }

    this.loadUsers(safePage);
  }

  onSearchChange(value: string): void {

    this.searchTerm = value;

    this.clearSearchDebounce();

    this.searchTimeoutId = setTimeout(() => {
      this.searchTimeoutId = null;
      this.loadUsers(0);
    }, 300);
  }

  clearSearch(): void {

    if (!this.searchTerm) {
      return;
    }

    this.clearSearchDebounce();

    this.searchTerm = '';
    this.loadUsers(0);
  }

  private runUserAction(
    userId: number,
    action: () => Observable<void>,
    successMessage?: string,
    removeFromCurrentPage = false
  ): void {

    this.actionLoadingId = userId;
    this.openedMenuUserId = null;
    this.selectedActionUser = null;
    this.errorMessage = '';

    action()
      .pipe(
        finalize(() => {
          this.actionLoadingId = null;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          if (removeFromCurrentPage && this.users.length === 1 && this.currentPage > 0) {
            this.currentPage--;
          }

          if (successMessage) {
            this.showSuccessToast(successMessage);
          }

          this.loadUsers();
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Não foi possível concluir a ação.';
        }
      });
  }

  private loadCategories(): void {

    this.categoriesService
      .getCategories(0, 100)
      .subscribe({
        next: (response: CategoryPageResponse<Category>) => {
          this.categories = response.content;
          this.changeDetectorRef.detectChanges();
        },
        error: (error) => {
          console.error(error);
        }
      });
  }

  private showSuccessToast(message: string): void {

    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: message,
      showConfirmButton: false,
      timer: 1800,
      timerProgressBar: true
    });
  }

  private clearSearchDebounce(): void {

    if (this.searchTimeoutId) {
      clearTimeout(this.searchTimeoutId);
      this.searchTimeoutId = null;
    }
  }

  private normalizePage(page: number): number {

    const numericPage = Number(page);

    return Number.isFinite(numericPage) && numericPage >= 0
      ? Math.floor(numericPage)
      : 0;
  }

  private normalizeTotalPages(totalPages: number): number {

    const numericTotalPages = Number(totalPages);

    return Number.isFinite(numericTotalPages) && numericTotalPages >= 0
      ? Math.floor(numericTotalPages)
      : 0;
  }

  private normalizeTotalElements(totalElements: number): number {

    const numericTotalElements = Number(totalElements);

    return Number.isFinite(numericTotalElements) && numericTotalElements >= 0
      ? Math.floor(numericTotalElements)
      : 0;
  }
}
