import {
  ChangeDetectorRef,
  Component, HostListener,
  OnInit,
  ViewEncapsulation,
  inject
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID} from '@angular/core';
type RegistrationField = {
  id: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'textarea';
  enabled: boolean;
  required: boolean;
};
type RegistrationData = {
  user: string;
  name: string;
  email: string;
  phone: string;
  comment: string;
  registeredAt: string;
};
type WaitingListRequest = {
  id: string;
  eventId: string;
  user: string;
  email: string;
  message: string;
  createdAt: string;
};
type EventData = {
  id: string;

  event_name: string;
  event_start_time: string;
  event_end_time: string;

  location: string;
  address: string;

  description: string;
  timezone: string;

  capacity: number | null;
  approvalRequired: boolean;

  participants: number;
  registrations: RegistrationData[];

  imageUrl: string | null;

  published: boolean;
  announced: boolean;

  publishedRecipients: string[];
  announcedRecipients: string[];

  publishCount: number;
  announceCount: number;

  price: number;
  currency: string;

  registrationFields: RegistrationField[];
};
type LocalUser = {
  name: string;
  email: string;
  password: string;
};
type CalendarData = {
  id: string;
  calendar_name: string;
  calendar_description: string;
  color: string;
  public_link: string;
  location_mode: 'city' | 'global'
};
type ServerCalendar = {
  id: string;
  calendarName: string;
  calendarDescription: string;
  color: string;
  publicLink: string;
  locationMode: 'city' | 'global';
  ownerId: string;
  createdAt: string;
  updatedAt: string;
};

type CalendarsResponse = {
  success: boolean;
  calendars: ServerCalendar[];
};

type CreateCalendarResponse = {
  success: boolean;
  calendar: ServerCalendar;
};

type NotificationData = {
  id: string;
  user: string;
  type: 'event_created' | 'event_published' | 'event_announced' |
  'registration' | 'event_changed' | 'event_deleted' |
  'reminder' | 'registration_confirmed';
  title: string;
  message: string;
  eventId: string | null;
  createdAt: string;
  read: boolean;
}
type AuthResponse = {
  success: boolean;
  user: {
    id: string;
    name: string;
    email: string;
    createdAt: string;
  };
  token: string;
};
type ServerEvent = {
  id: string;

  eventName: string;

  startTime: string;
  endTime: string;

  location: string;

  address?: string | null;

  description: string;
  timezone: string;

  capacity: number | null;

  approvalRequired: boolean;

  price: number;
  currency: string;

  imageUrl?: string | null;

  published?: boolean;
  announced?: boolean;

  ownerId: string;

  createdAt: string;
  updatedAt: string;

  _count?: {
    registrations: number;
  };
};

type CreateEventResponse = {
  success: boolean;
  event: ServerEvent;
};
type EventsResponse = {
  success: boolean;
  events: ServerEvent[];
};
type UpdateEventResponse = {
  success: boolean;
  event: ServerEvent;
};

type ServerRegistration = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  comment: string | null;
  registeredAt: string;
};

type RegistrationResponse = {
  success: boolean;
  registration: ServerRegistration;
};

type RegistrationsResponse = {
  success: boolean;
  registrations: ServerRegistration[];
};

type ServerReview = {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
  };
};

type ReviewsResponse = {
  success: boolean;
  reviews: ServerReview[];
};
@Component({
  selector: 'app-root',
  imports: [],
  templateUrl: './app.html',
  encapsulation: ViewEncapsulation.None
})
export class App implements OnInit {
  private cdr = inject(ChangeDetectorRef);
  currentSlide = 0;
  slides = [
    'slide3.png',
    'slide1.png',
    'slide2.png'
  ];
  events: EventData[] = [];
  publicEvents: EventData[] = [];
  notifications: NotificationData[] = [];
  calendars: CalendarData[] = [];
  calendarsLoading: boolean = false;
  calendarsLoadError: string = '';
  selectedEvents: 'future' | 'past' = 'future';
  selectedPosterEvents: 'future' | 'past' = 'future';
  selectedEventId: string | null = null;
  selectedCalendarColor: string = '#d9d9d9';
  selectedPriceFilter: 'all' | 'free' | 'paid' = 'all';
  calendarLocationMode: 'city' | 'global' = 'global';
  eventImageUrl: string | null = null;
  published: boolean = false;
  announced: boolean = false;
  private eventImageFile: File | null = null;
  currentUser: string | null = null;
  currentEmail: string | null = null;
  private readonly apiBaseUrl = 'https://eventhub-backend-1peb.onrender.com/api';
  private readonly publicBaseUrl =
    'https://ll.tailcab179.ts.net';
  private registeredUsers: LocalUser[] = [];
  private readonly usersStorageKey = 'gallery-local-users';
  selectedRegistrationEventId: string | null = null;
  selectedRegistrationSettingsEventId: string | null = null;
  selectedRegistrationFields: string | null = null;
  editingRegistrationFields: RegistrationField[] = [];
  accountMenuOpen: boolean = false;
  selectedLocation: string = '';
  locationDropdownOpen: boolean = false;
  isPaidEvent: boolean = false;
  eventPublished: boolean = false;
  ticketPrice: number = 100;
  ticketCurrency: string = 'PLN'
  editingEventId: string | null = null;
  selectedWaitingListEventId: string | null = null;
  waitingListRequests: WaitingListRequest[] = [];
  selectedOrganizerWaitingListEventId: string | null = null;
  selectedParticipantsEventId: string | null = null;
  selectedReviewsEventId: string | null = null;
  manageMenuEventId: string | null = null;
  eventReviews: ServerReview[] = [];
  reviewsLoading: boolean = false;
  loginRequiredDialogOpen: boolean = false;
  private authToken: string | null = null;
  eventSearchQuery = ''
  viewMode: 'grid' | 'list' = 'grid';
  expandedDescriptionIds: Set<string> = new Set();
  selectedCityFilter: string = '';
  publicEventsLoading = false;

  filtersOpen = false;
  filterPage: 'events' | 'poster' = 'events';

  draftPeriod: 'future' | 'past' = 'future';
  draftPriceFilter: 'all' | 'free' | 'paid' = 'all';
  private readonly platformId = inject(PLATFORM_ID);
  @HostListener('window:scroll')
  onWindowScroll(): void {
    if (this.filtersOpen) {
       this.filtersOpen = false;
    }
  }
  private normalizeSearchText(value: string): string {
    return value
      .normalize('NFC')
      .trim()
      .toLocaleLowerCase('uk-UA');
  }
  openFilters(page: 'events' | 'poster'): void {
    if (this.filtersOpen && this.filterPage === page) {
      this.filtersOpen = false;
      return;
    }

    this.filterPage = page;

    this.draftPeriod =
      page === 'events'
        ? this.selectedEvents
        : this.selectedPosterEvents;

    this.draftPriceFilter = this.selectedPriceFilter;

    this.filtersOpen = true;
  }

  applyFilters(): void {
    if (this.filterPage === 'events') {
      this.selectedEvents = this.draftPeriod;
    } else {
      this.selectedPosterEvents = this.draftPeriod;
    }

    this.selectedPriceFilter = this.draftPriceFilter;
    this.filtersOpen = false;
  }

  getShortDescription(description: string): string {
    return description.length > 180
      ? description.substring(0, 180) + '...'
      : description;
  }
  toggleDescription(eventId: string): void {
    const updatedIds = new Set(this.expandedDescriptionIds);

    if (updatedIds.has(eventId)) {
      updatedIds.delete(eventId);
    } else {
      updatedIds.add(eventId);
    }

    this.expandedDescriptionIds = updatedIds;
  }

  isDescriptionExpanded(eventId: string): boolean {
    return this.expandedDescriptionIds.has(eventId);
  }
  setPriceFilter(filter: 'all' | 'free' | 'paid'): void {
    this.selectedPriceFilter = filter;
  }
  setCityFilter(city: string): void {
    this.selectedCityFilter = city;
  }
  onEventSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.eventSearchQuery = input.value;
  }

  clearEventSearch(): void {
    this.eventSearchQuery = '';
  }
  setViewMode(mode: 'grid' | 'list'): void {
    this.viewMode = mode;
  }
  get filteredEvents() {
    const query = this.normalizeSearchText(this.eventSearchQuery);

    const exchangeRates: Record<string, number> = {
      PLN: 1,
      EUR: 4.25,
      USD: 3.65,
      UAH: 0.087
    };

    return this.displayedEvents
      .filter(event => {
        const matchesSearch = this.normalizeSearchText(
          event.event_name || ''
        ).includes(query);

        const matchesPrice =
          this.selectedPriceFilter === 'all' ||
          (this.selectedPriceFilter === 'free' && !(event.price > 0)) ||
          (this.selectedPriceFilter === 'paid' && event.price > 0);
        const cityQuery = this.normalizeSearchText(this.selectedCityFilter);

        const matchesCity =
          !cityQuery ||
          this.normalizeSearchText(event.location || '').includes(cityQuery);
        return matchesSearch && matchesPrice && matchesCity;
      })
      .sort((a, b) => {
        const priceA =
          (a.price ?? 0) * (exchangeRates[a.currency] ?? 1);

        const priceB =
          (b.price ?? 0) * (exchangeRates[b.currency] ?? 1);

        if ((priceA > 0) !== (priceB > 0)) {
          return priceA > 0 ? -1 : 1;
        }

        if (priceA !== priceB) {
          return priceB - priceA;
        }

        return new Date(a.event_start_time).getTime() -
          new Date(b.event_start_time).getTime();
      });
  }

  get filteredPublicEvents() {
    const query = this.eventSearchQuery.trim().toLowerCase();

    const exchangeRates: Record<string, number> = {
      PLN: 1,
      EUR: 4.25,
      USD: 3.65,
      UAH: 0.087
    };

    return this.displayedPublicEvents
      .filter(event => {
        const matchesSearch = (event.event_name || '')
          .toLowerCase()
          .includes(query);

        const matchesPrice =
          this.selectedPriceFilter === 'all' ||
          (this.selectedPriceFilter === 'free' && !(event.price > 0)) ||
          (this.selectedPriceFilter === 'paid' && event.price > 0);
        const cityQuery = this.selectedCityFilter.trim().toLowerCase();

        const matchesCity =
          !cityQuery ||
          (event.location || '').toLowerCase().includes(cityQuery);
        return matchesSearch && matchesPrice && matchesCity;
      })
      .sort((a, b) => {
        const priceA =
          (a.price ?? 0) * (exchangeRates[a.currency] ?? 1);

        const priceB =
          (b.price ?? 0) * (exchangeRates[b.currency] ?? 1);

        if ((priceA > 0) !== (priceB > 0)) {
          return priceA > 0 ? -1 : 1;
        }

        if (priceA !== priceB) {
          return priceB - priceA;
        }

        return new Date(a.event_start_time).getTime() -
          new Date(b.event_start_time).getTime();
      });
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {

    const target = event.target as Node;
    const targetElement = event.target as HTMLElement | null;
    // Закрываем фильтры при клике за пределами панели.
    if (
      this.filtersOpen &&
      !targetElement?.closest('.filter-dropdown-wrap')
    ) {
      this.filtersOpen = false;
    }
    // Закрываем кастомное меню «Керувати подією» при клике вне него.
    if (!targetElement?.closest('.event-manage-dropdown')) {
      this.manageMenuEventId = null;
    }


    // Закрываем окно аккаунта при клике вне него

    const accountButton =
      document.querySelector('.profile-btn');

    const accountMenu =
      document.querySelector('.account-menu');

    if (
      this.accountMenuOpen &&
      !accountButton?.contains(target) &&
      !accountMenu?.contains(target)
    ) {
      this.accountMenuOpen = false;
    }


    // Закрываем окно сповіщень при клике вне него

    const notificationButton =
      document.querySelector('.icon-btn-notification-btn');

    const notificationsPanel =
      this.getEl('notificationsPanel');

    if (
      notificationsPanel &&
      notificationsPanel.style.display !== 'none' &&
      !notificationButton?.contains(target) &&
      !notificationsPanel.contains(target)
    ) {
      notificationsPanel.style.display = 'none';
      notificationsPanel.style.visibility = 'hidden';
    }
  }
  resetCreateFormValidation(): void {
    const fieldIds = [
      'event-title',
      'event-start-date',
      'event-start-time',
      'event-end-date',
      'event-end-time',
      'event-address',
      'event-description',
      'event-capacity',
      'ticket-price'
    ];

    fieldIds.forEach(id => {
      const element = document.getElementById(id);

      if (element instanceof HTMLInputElement) {
        this.setFieldInvalid(element, false);
        this.setFieldError(element, '');
      } else if (element instanceof HTMLTextAreaElement) {
        element.classList.remove('input-invalid');
        element.removeAttribute('aria-invalid');
      }
    });

    document.querySelectorAll('#create-page .input-invalid').forEach(element => {
      element.classList.remove('input-invalid');
    });

    this.getEl<HTMLDivElement>('event-cover-card')
      ?.classList.remove('cover-invalid');
  }
  ngOnInit(): void {
    console.log('App initialized');

    this.loadLocalUsers();

    if (isPlatformBrowser(this.platformId)) {
      this.authToken =
        localStorage.getItem('eventhub-token');

      this.checkEventReminders();

      setInterval(() => {
        this.currentSlide =
          (this.currentSlide + 1) % this.slides.length;

        this.cdr.detectChanges();
      }, 5000);

      void this.openEventFromUrl();
    }
  }
  onDateTimeShellClick(event: MouseEvent, inputId: string): void {
    const isMobileOrTablet = window.matchMedia(
      '(max-width: 768px), (hover: none) and (pointer: coarse) and (min-width: 769px)'
    ).matches;

    if (!isMobileOrTablet) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    const input = document.getElementById(inputId) as HTMLInputElement | null;

    if (!input) {
      return;
    }

    try {
      input.showPicker();
    } catch (error) {
      console.error('Не удалось открыть системный календарь или часы:', error);
    }
  }
  openDateTimePicker(inputId: string): void {
    console.log('Нажатие на иконку:', inputId);

    const input = document.getElementById(inputId) as HTMLInputElement | null;

    if (!input) {
      console.error('Поле не найдено:', inputId);
      return;
    }

    const pickerInput = input as HTMLInputElement & {
      showPicker?: () => void;
    };

    try {
      if (typeof pickerInput.showPicker === 'function') {
        pickerInput.showPicker();
      } else {
        input.focus();
        input.click();
      }
    } catch (error) {
      console.error('Не удалось открыть календарь или часы:', error);
    }
  }
  toggleAccountMenu(): void {
    this.accountMenuOpen = !this.accountMenuOpen;
  }

  logout(): void {
    this.accountMenuOpen = false;
    this.authToken = null;
    this.currentUser = null;
    this.currentEmail = null;

    localStorage.removeItem('eventhub-token');

    location.reload();
  }
  toggleLocationDropdown(): void {
    this.locationDropdownOpen = !this.locationDropdownOpen;
  }

  selectLocation(location: string): void {
    this.selectedLocation = location;
    this.locationDropdownOpen = false;
  }
  private mapServerEvent(
    serverEvent: ServerEvent
  ): EventData {

    return {
      id:
        serverEvent.id,

      event_name:
        serverEvent.eventName,

      event_start_time:
        serverEvent.startTime,

      event_end_time:
        serverEvent.endTime,

      location:
        serverEvent.location ?? '',

      address:
        serverEvent.address ?? '',

      description:
        serverEvent.description ?? '',

      timezone:
        serverEvent.timezone ??
        'Europe/Warsaw',

      capacity:
        serverEvent.capacity ?? null,

      approvalRequired:
        serverEvent.approvalRequired ??
        false,

      participants:
        serverEvent._count
          ?.registrations ?? 0,

      registrations: [],

      imageUrl:
        serverEvent.imageUrl ?? null,

      published:
        serverEvent.published ?? false,

      announced:
        serverEvent.announced ?? false,

      publishedRecipients: [],
      announcedRecipients: [],

      publishCount: 0,
      announceCount: 0,

      price:
        serverEvent.price ?? 0,

      currency:
        serverEvent.currency ?? 'PLN',

      registrationFields: [
        {
          id: 'name',
          label: "Ім'я та прізвище",
          type: 'text',
          enabled: true,
          required: true
        },
        {
          id: 'email',
          label: 'Email',
          type: 'email',
          enabled: true,
          required: true
        },
        {
          id: 'phone',
          label: 'Телефон',
          type: 'tel',
          enabled: true,
          required: false
        },
        {
          id: 'comment',
          label: 'Коментар',
          type: 'textarea',
          enabled: true,
          required: false
        }
      ]
    };
  }
  private async loadEventsFromServer(): Promise<void> {
    try {
      const response =
        await this.fetchJson<EventsResponse>(
          '/events',
          {
            method: 'GET',
            headers: this.getAuthHeaders()
          }
        );

      console.log(
        '[EVENTS FROM BACKEND]',
        response.events
      );

      this.events =
        response.events.map(
          serverEvent =>
            this.mapServerEvent(
              serverEvent
            )
        );

      console.log(
        '[EVENTS IN ANGULAR]',
        this.events
      );

      this.cdr.detectChanges();

    } catch (error) {
      console.error(
        '[LOAD EVENTS ERROR]',
        error
      );

      this.events = [];
    }
  }
  async copyEventLink(eventId: string): Promise<void> {

    const event =
      this.events.find(item => item.id === eventId) ??
      this.publicEvents.find(item => item.id === eventId);

    if (!event) {
      alert('Подію не знайдено.');
      return;
    }

    if (!event.published) {
      alert('Спочатку опублікуйте подію.');
      return;
    }

    const eventUrl =
      `${window.location.origin}/?event=${encodeURIComponent(eventId)}`;

    try {

      await navigator.clipboard.writeText(eventUrl);

      alert('Посилання на подію скопійовано.');

    } catch {

      const textarea =
        document.createElement('textarea');

      textarea.value = eventUrl;

      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';

      document.body.appendChild(textarea);

      textarea.select();

      document.execCommand('copy');

      textarea.remove();

      alert('Посилання на подію скопійовано.');
    }
  }
  private async openEventFromUrl(): Promise<void> {

    const params =
      new URLSearchParams(window.location.search);

    const eventId =
      params.get('event');

    if (!eventId) {
      return;
    }

    await this.openPoster();

    this.cdr.detectChanges();

    setTimeout(() => {

      const eventElement =
        document.getElementById(
          `public-event-${eventId}`
        );

      if (!eventElement) {
        return;
      }

      eventElement.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });

      eventElement.classList.add(
        'shared-event-highlight'
      );

    }, 100);
  }
    private async loadPublicEventsFromServer(): Promise<void> {
        this.publicEventsLoading = true;
        this.cdr.detectChanges();

        try {
            const response = await this.fetchJson<EventsResponse>(
                '/events/public',
                {
                    method: 'GET'
                }
            );

            console.log(
                '[PUBLIC EVENTS FROM SERVER]',
                response.events
            );

            const serverEvents = response.events.map(
                event => this.mapServerEvent(event)
            );

            // Опубликованные события текущего пользователя
            const localPublishedEvents = this.events.filter(
                event => event.published
            );

            // Объединяем события сервера и локальные события
            const eventsMap = new Map<string, EventData>();

            serverEvents.forEach(event => {
                eventsMap.set(event.id, event);
            });

            localPublishedEvents.forEach(event => {
                eventsMap.set(event.id, event);
            });

            this.publicEvents = Array.from(eventsMap.values());

        } catch (error) {
            console.error(
                '[PUBLIC EVENTS ERROR]',
                error
            );

            // Сохраняем локально опубликованные события
            this.publicEvents = this.events.filter(
                event => event.published
            );

        } finally {
            this.publicEventsLoading = false;
            this.cdr.detectChanges();
        }
    }
  private async deleteEventOnServer(
    eventId: string
  ): Promise<void> {

    await this.fetchJson<{
      success: boolean;
      message: string;
    }>(
      `/events/${eventId}`,
      {
        method: 'DELETE',
        headers: this.getAuthHeaders()
      }
    );
  }
  private checkEventReminders(): void {
    const now = new Date();

    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    const currentDay = now.getDate();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();

    this.events.forEach(event => {
      const [dateValue, timeValue] =
        event.event_start_time.split('T');

      if (!dateValue || !timeValue) {
        return;
      }

      const [year, month, day] =
        dateValue.split('-').map(Number);

      const [hour, minute] =
        timeValue.split(':').map(Number);

      if (
        year === currentYear &&
        month === currentMonth &&
        day === currentDay &&
        hour === currentHour &&
        minute === currentMinute
      ) {
        const alreadyNotified = this.notifications.some(
          notification =>
            notification.type === 'reminder' &&
            notification.eventId === event.id
        );

        if (alreadyNotified) {
          return;
        }

        this.addNotification(
          'reminder',
          'Подія почалася',
          `Подія "${event.event_name}" почалася. Не пропустіть її!`,
          event.id
        );
      }
    });
  }
  get publishedEvents(): EventData[] {
    return this.displayedPublicEvents;
  }

  get publicFutureEvents(): EventData[] {
    const now = Date.now();

    return this.publicEvents
      .filter(event => {
        const endTime = new Date(event.event_end_time).getTime();

        return !Number.isNaN(endTime) && endTime >= now;
      })
      .sort((a, b) => {
        return (
          new Date(a.event_start_time).getTime() -
          new Date(b.event_start_time).getTime()
        );
      });
  }

  get publicPastEvents(): EventData[] {
    const now = Date.now();

    return this.publicEvents
      .filter(event => {
        const endTime = new Date(event.event_end_time).getTime();

        return !Number.isNaN(endTime) && endTime < now;
      })
      .sort((a, b) => {
        return (
          new Date(b.event_end_time).getTime() -
          new Date(a.event_end_time).getTime()
        );
      });
  }

  get displayedPublicEvents(): EventData[] {
    return this.selectedPosterEvents === 'future'
      ? this.publicFutureEvents
      : this.publicPastEvents;
  }

  showPublicFutureEvents(): void {
    this.selectedPosterEvents = 'future';
  }

  showPublicPastEvents(): void {
    this.selectedPosterEvents = 'past';
  }

  private findEventById(id: string): EventData | null {
    return (
      this.events.find(event => event.id === id) ??
      this.publicEvents.find(event => event.id === id) ??
      null
    );
  }

  private updateEventParticipantCount(
    eventId: string,
    participants: number
  ): void {
    const update = (list: EventData[]): EventData[] =>
      list.map(event =>
        event.id === eventId
          ? { ...event, participants }
          : event
      );

    this.events = update(this.events);
    this.publicEvents = update(this.publicEvents);
  }
  private generateId(): string {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }

    return `${Date.now()}-${Math.random()}`;
  }
  private addNotification(
    type: NotificationData['type'],
    title: string,
    message: string,
    eventId: string | null = null
  ): void {

    if (!this.currentUser) {
      return;
    }

    const notification: NotificationData = {
      id: Date.now().toString(),
      user: this.currentUser || 'guest',
      type,
      title,
      message,
      eventId,
      createdAt: new Date().toISOString(),
      read: false
    };
    this.notifications.unshift(notification);
    this.updateNotificationBadge();
    if (this.getEl('notificationsPanel')?.style.display !== 'none') {
      this.renderNotifications();
    }
  }
  private getEl<T extends HTMLElement = HTMLElement>(
    id: string
  ): T | null {

    return document.getElementById(id) as T | null;
  }


  private show(
    id: string,
    display = 'block'
  ): void {

    const el = this.getEl(id);

    if (!el) {
      return;
    }

    el.classList.remove('hidden');

    el.style.display = display;
    el.style.visibility = 'visible';
  }


  private async fetchJson<T>(
    path: string,
    options: RequestInit = {}
  ): Promise<T> {
    const response = await fetch(`${this.apiBaseUrl}${path}`, options);
    const contentType = response.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');

    const payload: unknown = isJson
      ? await response.json()
      : await response.text();

    if (!response.ok) {
      let message = `Request failed with status ${response.status}`;

      if (
        isJson &&
        payload !== null &&
        typeof payload === 'object'
      ) {
        const errorPayload = payload as {
          message?: string;
          error?: string;
        };

        message =
          errorPayload.message ||
          errorPayload.error ||
          message;
      } else if (typeof payload === 'string' && payload.trim()) {
        const plainText = payload
          .replace(/<script[\s\S]*?<\/script>/gi, ' ')
          .replace(/<style[\s\S]*?<\/style>/gi, ' ')
          .replace(/<[^>]+>/g, ' ')
          .replace(/&nbsp;/g, ' ')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&amp;/g, '&')
          .replace(/\s+/g, ' ')
          .trim();

        if (/Cannot\s+(GET|POST|PUT|PATCH|DELETE)/i.test(plainText)) {
          message =
            'API-маршрут не знайдено на backend. Перезапустіть backend після заміни app.ts та route-файлів.';
        } else {
          message = plainText || message;
        }
      }

      throw new Error(message);
    }

    return payload as T;
  }

  private hide(id: string): void {

    const el = this.getEl(id);

    if (!el) {
      return;
    }

    el.classList.add('hidden');

    el.style.display = 'none';
    el.style.visibility = 'hidden';
  }

  /**
   * Перемикає основні сторінки застосунку так, щоб одночасно
   * була видимою тільки одна з них. Це не дає сторінкам
   * «накладатися» одна під одною під час переходів.
   */
  private switchAppPage(
    pageId: 'events-page' | 'poster-page' | 'create-page' | 'calendars-page' | 'create-calendar-page'
  ): void {

    const appPages = [
      'auth-page',
      'entry-page',
      'events-page',
      'poster-page',
      'create-page',
      'calendars-page',
      'create-calendar-page'
    ] as const;

    appPages.forEach(id => {
      if (id !== pageId) {
        this.hide(id);
      }
    });

    this.show(pageId, 'block');

    if (pageId !== 'poster-page') {
      this.hide('publicPosterHeader');
      const posterPage = this.getEl('poster-page');
      posterPage?.classList.remove('public-poster-view');
    }

    // Закрываем временные панели при переходе на другую страницу.
    this.accountMenuOpen = false;

    const notificationsPanel = this.getEl('notificationsPanel');
    if (notificationsPanel) {
      notificationsPanel.style.display = 'none';
      notificationsPanel.style.visibility = 'hidden';
    }

    const reviewsOverlay = this.getEl('reviews-overlay');
    if (reviewsOverlay) {
      reviewsOverlay.style.display = 'none';
    }
    this.selectedReviewsEventId = null;
    this.eventReviews = [];
    this.reviewsLoading = false;

    // Каждая новая страница открывается с начала, а не со старой позиции скролла.
    window.scrollTo(0, 0);
  }
  /** Повертає користувача на вступну сторінку EventHub з будь-якого розділу. */
  goHome(): void {
    const appPages = [
      'events-page',
      'poster-page',
      'create-page',
      'calendars-page',
      'create-calendar-page'
    ] as const;

    appPages.forEach(id => this.hide(id));

    this.hide('authPage');
    this.hide('authHeader');
    this.hide('publicPosterHeader');
    this.hide('topbar');

    const posterPage = this.getEl('poster-page');
    posterPage?.classList.remove('public-poster-view');

    this.accountMenuOpen = false;

    const notificationsPanel = this.getEl('notificationsPanel');
    if (notificationsPanel) {
      notificationsPanel.style.display = 'none';
      notificationsPanel.style.visibility = 'hidden';
    }

    this.show('entry-page', 'block');

    // Якщо головна була відкрита через ?event=..., прибираємо параметр,
    // щоб сторінка знову не перекинула користувача до афіші після оновлення.
    if (window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }

    window.scrollTo(0, 0);
  }

  /**
   * Клік по логотипу у верхній панелі означає вихід з акаунта
   * і повернення на вступну сторінку.
   */
  goHomeFromAccount(): void {
    this.accountMenuOpen = false;
    this.authToken = null;
    this.currentUser = null;
    this.currentEmail = null;

    localStorage.removeItem('eventhub-token');

    // Не залишаємо в пам'яті приватні дані попереднього користувача.
    this.events = [];
    this.calendars = [];

    this.goHome();
  }

  /**
   * Очищает поля входа и регистрации, чтобы при каждом новом
   * открытии формы пользователь видел только placeholder.
   */
  private resetAuthInputs(): void {
    // Очищаем поля регистрации
    const signupInputIds = [
      'el4',
      'el6',
      'el8',
      'el10'
    ];

    signupInputIds.forEach(id => {
      const input = this.getInput(id);
      if (input) {
        input.value = '';
      }
    });

    // Заполняем поля входа
    const loginEmail = this.getInput('el18');
    const loginPassword = this.getInput('el20');

    if (loginEmail) {
      loginEmail.value = 'postvolodymyr11@gmail.com';
    }

    if (loginPassword) {
      loginPassword.value = 'volodymyr11';
    }
  }
  private openAuthPage(mode: 'signup' | 'login'): void {
    // Каждый новый вход на Login / Sign Up начинается с пустых полей.
    this.resetAuthInputs();
    this.hide('entry-page');
    this.hide('publicPosterHeader');
    this.hide('topbar');

    const appPages = [
      'events-page',
      'poster-page',
      'create-page',
      'calendars-page',
      'create-calendar-page'
    ] as const;

    appPages.forEach(id => this.hide(id));

    const posterPage = this.getEl('poster-page');
    posterPage?.classList.remove('public-poster-view');

    this.show('authPage', 'flex');
    this.show('authHeader', 'flex');

    if (mode === 'signup') {
      this.show('signupCard');
      this.hide('loginCard');
    } else {
      this.hide('signupCard');
      this.show('loginCard');
    }

    window.scrollTo(0, 0);
  }

  private requireLoginFromPublicPoster(): boolean {
    if (this.authToken && this.currentUser) {
      return true;
    }

    this.loginRequiredDialogOpen = true;
    this.cdr.detectChanges();
    return false;
  }

  closeLoginRequiredDialog(): void {
    this.loginRequiredDialogOpen = false;
  }

  openLoginFromRequiredDialog(event: Event): void {
    event.preventDefault();
    this.loginRequiredDialogOpen = false;
    this.openAuthPage('login');
  }

  private async postJson<T>(path: string, body: unknown): Promise<T> {
    return this.fetchJson<T>(path, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(body)
    });
  }
  private async registerUserOnServer(
    name: string,
    email: string,
    password: string
  ): Promise<AuthResponse> {

    const response = await fetch(
      `${this.apiBaseUrl}/auth/register`,
      {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify({
          name,
          email,
          password
        })
      }
    );

    const contentType =
      response.headers.get('content-type') ?? '';

    if (!contentType.includes('application/json')) {
      const text = await response.text();

      throw new Error(
        `Backend returned HTTP ${response.status}: ${text}`
      );
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message ||
        data.error ||
        `Registration failed: HTTP ${response.status}`
      );
    }

    return data as AuthResponse;
  }
  private async createEventOnServer(
    data: {
      eventName: string;

      startTime: string;
      endTime: string;

      location: string;
      address: string;

      description: string;
      timezone: string;

      capacity: number | null;

      approvalRequired: boolean;

      price: number;
      currency: string;

      imageUrl: string | null;
    }
  ): Promise<ServerEvent> {

    const response =
      await this.fetchJson<CreateEventResponse>(
        '/events',
        {
          method: 'POST',
          headers: this.getAuthHeaders(),
          body: JSON.stringify(data)
        }
      );

    return response.event;
  }
  private async publishEventOnServer(
    eventId: string
  ): Promise<ServerEvent> {

    const response =
      await this.fetchJson<UpdateEventResponse>(
        `/events/${eventId}/publish`,
        {
          method: 'PATCH',
          headers:
            this.getAuthHeaders()
        }
      );

    return response.event;
  }

  private async setEventPublishedOnServer(
    eventId: string,
    published: boolean
  ): Promise<boolean> {

    const response =
      await this.fetchJson<{
        success: boolean;
        event: {
          id: string;
          published: boolean;
        };
      }>(
        `/events/${eventId}/status`,
        {
          method: 'PATCH',
          headers: this.getAuthHeaders(),
          body: JSON.stringify({
            published
          })
        }
      );

    return response.event.published;
  }
  private async updateEventOnServer(
    eventId: string,

    data: {
      eventName: string;

      startTime: string;
      endTime: string;

      location: string;
      address: string;

      description: string;
      timezone: string;

      capacity: number | null;

      approvalRequired: boolean;

      price: number;
      currency: string;

      imageUrl: string | null;
    }
  ): Promise<ServerEvent> {

    const response =
      await this.fetchJson<UpdateEventResponse>(
        `/events/${eventId}`,
        {
          method: 'PUT',
          headers: this.getAuthHeaders(),
          body: JSON.stringify(data)
        }
      );

    return response.event;
  }
  private getAuthHeaders(): HeadersInit {

    const token =
      this.authToken ??
      localStorage.getItem('eventhub-token');

    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };

    if (token) {
      headers['Authorization'] =
        `Bearer ${token}`;
    }

    return headers;
  }
  private async loginUserOnServer(
    email: string,
    password: string
  ): Promise<AuthResponse> {

    const response = await fetch(
      `${this.apiBaseUrl}/auth/login`,
      {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json'
        },

        body: JSON.stringify({
          email,
          password
        })
      }
    );

    const contentType =
      response.headers.get('content-type') ?? '';

    if (!contentType.includes('application/json')) {
      const text = await response.text();

      throw new Error(
        `Backend returned HTTP ${response.status}: ${text}`
      );
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message ||
        data.error ||
        `Login failed: HTTP ${response.status}`
      );
    }

    return data as AuthResponse;
  }

  cl(): void {
    this.openAuthPage('signup');
  }

  cl4(): void {
    this.openAuthPage('login');
  }

  cl2(): void {
    this.openAuthPage('login');
  }

  private getInput(id: string): HTMLInputElement | null {
    return document.getElementById(id) as HTMLInputElement | null;
  }
  private email(value: string): boolean {
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return pattern.test(value);
  }
  private saveLocalUsers(): void {
    localStorage.setItem(this.usersStorageKey, JSON.stringify(this.registeredUsers));
  }
  private async enterApp(name: string, email: string): Promise<void> {
    this.currentUser = name;
    this.currentEmail = email;
    await this.loadEventsFromServer();
    await this.loadCalendarsFromServer();
  }
  async cl3(): Promise<void> {
    const topbar = this.getEl('topbar');
    const logo = this.getEl('logo');
    const nameInput = this.getInput('el4');
    const emailInput = this.getInput('el6');
    const passwordInput = this.getInput('el8');
    const repeatPasswordInput = this.getInput('el10');
    const name = nameInput?.value.trim() || '';
    const email = emailInput?.value.trim() || '';
    const password = passwordInput?.value || '';
    const repeatPassword = repeatPasswordInput?.value || '';
    if (name.length >= 100) {
      alert('The name must be 100 characters long—no more, no less.');
      return;
    }
    if (password !== repeatPassword) {
      alert('Passwords do not match');
      return;
    }
    if (!this.email(email)) {
      alert('Email must be in the format example@gmail.com');
      return;
    }
    try {
      const auth = await this.registerUserOnServer(
        name,
        email,
        password
      );
      const serverUser = auth.user;
      this.authToken = auth.token;
      localStorage.setItem(
        'eventhub-token',
        auth.token
      );
      this.currentUser = serverUser.name;
      this.currentEmail = serverUser.email;
      const existingUserIndex = this.registeredUsers.findIndex(
        (user) => user.email === email
      );
      const localUser: LocalUser = {
        name: serverUser.name,
        email: serverUser.email,
        password
      };
      if (existingUserIndex >= 0) {
        this.registeredUsers[existingUserIndex] = localUser;
      } else {
        this.registeredUsers.push(localUser);
      }
      this.saveLocalUsers();
      await this.enterApp(
        serverUser.name,
        serverUser.email
      );
    }
    catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : 'Registration failed'
      );
      return;
    }
    if (topbar) {
      topbar.style.display = 'flex';
      topbar.style.visibility = 'visible';
      topbar.className = 'topbar events-topbar';
    }
    this.hide('authPage');
    this.hide('signupCard');
    this.hide('loginCard');
    this.hide('authHeader');

    if (logo) {
      logo.style.color = 'white';
    }

    this.switchAppPage('events-page');
  }


  /* ==============================
     EVENT LIST
  ============================== */

  /*openEvents(): void {

    this.hide('create-page');

    this.show(
      'events-page',
      'block'
    );

    const topbar =
      this.getEl('topbar');

    if (topbar) {

      topbar.className =
        'topbar events-topbar';
    }
  }*/
  openCreateCalendar(): void {

    this.switchAppPage('create-calendar-page');

    const topbar =
      this.getEl('topbar');

    if (topbar) {
      topbar.className =
        'topbar events-topbar';
    }
  }
  selectCalendarColor(
    color: string,
    event: Event
  ): void {

    this.selectedCalendarColor = color;

    const buttons =
      document.querySelectorAll(
        '.calendar-color'
      );

    buttons.forEach(button => {
      button.classList.remove('selected');
    });

    const target =
      event.currentTarget as HTMLElement;

    target.classList.add('selected');


    const avatar =
      document.querySelector(
        '.calendar-create-avatar'
      ) as HTMLElement | null;

    if (avatar) {
      avatar.style.background = color;
    }
  }
  setCalendarLocationMode(
    mode: 'city' | 'global'
  ): void {

    this.calendarLocationMode = mode;

    const city =
      this.getEl('location-city');

    const global =
      this.getEl('location-global');

    city?.classList.remove('active');
    global?.classList.remove('active');

    if (mode === 'city') {
      city?.classList.add('active');
    } else {
      global?.classList.add('active');
    }
  }
  private mapServerCalendar(serverCalendar: ServerCalendar): CalendarData {
    return {
      id: serverCalendar.id,
      calendar_name: serverCalendar.calendarName,
      calendar_description: serverCalendar.calendarDescription ?? '',
      color: serverCalendar.color ?? '#d9d9d9',
      public_link: serverCalendar.publicLink ?? '',
      location_mode: serverCalendar.locationMode === 'city' ? 'city' : 'global'
    };
  }

  private async loadCalendarsFromServer(): Promise<void> {
    this.calendarsLoading = true;
    this.calendarsLoadError = '';

    try {
      const response = await this.fetchJson<CalendarsResponse | ServerCalendar[]>(
        '/calendars',
        {
          method: 'GET',
          headers: this.getAuthHeaders()
        }
      );

      // Поддерживаем текущий ответ { success, calendars } и старый ответ-массив.
      const serverCalendars = Array.isArray(response)
        ? response
        : Array.isArray(response.calendars)
          ? response.calendars
          : [];

      this.calendars = serverCalendars.map(serverCalendar =>
        this.mapServerCalendar(serverCalendar)
      );

      console.log('[CALENDARS FROM BACKEND]', this.calendars);
    } catch (error) {
      console.error('[LOAD CALENDARS ERROR]', error);
      this.calendars = [];
      this.calendarsLoadError =
        error instanceof Error
          ? error.message
          : 'Не вдалося завантажити календарі.';
    } finally {
      this.calendarsLoading = false;
      this.cdr.detectChanges();
    }
  }

  private async createCalendarOnServer(data: {
    calendarName: string;
    calendarDescription: string;
    color: string;
    publicLink: string;
    locationMode: 'city' | 'global';
  }): Promise<ServerCalendar> {
    const response = await this.fetchJson<CreateCalendarResponse>(
      '/calendars',
      {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(data)
      }
    );

    return response.calendar;
  }

  async submitCalendar(): Promise<void> {
    const name = this.getEl<HTMLInputElement>('calendar-name');
    const description = this.getEl<HTMLTextAreaElement>('calendar-description');
    const link = this.getEl<HTMLInputElement>('calendar-link');

    if (!name) {
      return;
    }

    const calendarName = name.value.trim();

    if (calendarName === '') {
      alert('Введіть назву календаря.');
      name.focus();
      return;
    }

    if (!this.authToken) {
      alert('Спочатку увійдіть в акаунт.');
      return;
    }

    try {
      await this.createCalendarOnServer({
        calendarName,
        calendarDescription: description?.value.trim() || '',
        color: this.selectedCalendarColor,
        publicLink: link?.value.trim() || '',
        locationMode: this.calendarLocationMode
      });

      this.clearCalendarForm();
      this.switchAppPage('calendars-page');

      // После создания перечитываем список именно из PostgreSQL,
      // чтобы экран «Календарі» всегда отображал состояние backend.
      await this.loadCalendarsFromServer();
    } catch (error) {
      console.error('[CREATE CALENDAR ERROR]', error);
      alert(
        error instanceof Error
          ? error.message
          : 'Не вдалося створити календар.'
      );
    }
  }
  private clearCalendarForm(): void {

    const name =
      this.getEl<HTMLInputElement>(
        'calendar-name'
      );

    const description =
      this.getEl<HTMLTextAreaElement>(
        'calendar-description'
      );

    const link =
      this.getEl<HTMLInputElement>(
        'calendar-link'
      );


    if (name) {
      name.value = '';
    }

    if (description) {
      description.value = '';
    }

    if (link) {
      link.value = '';
    }


    this.selectedCalendarColor =
      '#d9d9d9';

    this.calendarLocationMode =
      'global';

    const colorButtons =
      document.querySelectorAll<HTMLElement>(
        '.calendar-color'
      );

    colorButtons.forEach(button => {
      button.classList.toggle(
        'selected',
        button.dataset['color'] === '#d9d9d9'
      );
    });

    const avatar =
      document.querySelector(
        '.calendar-create-avatar'
      ) as HTMLElement | null;

    if (avatar) {
      avatar.style.background = '#d9d9d9';
    }

    const city =
      this.getEl('location-city');

    const global =
      this.getEl('location-global');

    city?.classList.remove('active');
    global?.classList.add('active');
  }
  openEventImagePicker(): void {
    const input = this.getEl<HTMLInputElement>('event-image-input')
    if (!input) return;
    input.click()
  }
  onEventImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      alert('Оберіть файл зображення.');
      input.value = '';
      return;
    }

    const maxSize = 10 * 1024 * 1024;

    if (file.size > maxSize) {
      alert('Розмір зображення не повинен перевищувати 10 MB.');
      input.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      this.eventImageFile = file;

      this.eventImageUrl =
        typeof reader.result === 'string'
          ? reader.result
          : null;

      if (this.eventImageUrl) {
        this.getEl<HTMLDivElement>('event-cover-card')
          ?.classList.remove('cover-invalid');
      }

      this.cdr.detectChanges();
    };

    reader.onerror = () => {
      alert('Не вдалося завантажити зображення.');
      input.value = '';
    };

    reader.readAsDataURL(file);
  }

  showFutureEvents(): void {

    this.selectedEvents = 'future';
  }


  showPastEvents(): void {

    this.selectedEvents = 'past';
  }


  get futureEvents(): EventData[] {
    const now = Date.now();

    return this.events
      .filter(event => {
        const endTime =
          new Date(event.event_end_time).getTime();

        return (
          !Number.isNaN(endTime) &&
          endTime >= now
        );
      })
      .sort((a, b) => {
        return (
          new Date(a.event_start_time).getTime() -
          new Date(b.event_start_time).getTime()
        );
      });
  }


  get pastEvents(): EventData[] {
    const now = Date.now();

    return this.events
      .filter(event => {
        const endTime =
          new Date(event.event_end_time).getTime();

        return (
          !Number.isNaN(endTime) &&
          endTime < now
        );
      })
      .sort((a, b) => {
        return (
          new Date(b.event_end_time).getTime() -
          new Date(a.event_end_time).getTime()
        );
      });
  }


  get displayedEvents(): EventData[] {

    if (
      this.selectedEvents === 'future'
    ) {

      return this.futureEvents;
    }

    return this.pastEvents;
  }


  /* ==============================
     CREATE EVENT PAGE
  ============================== */

  createEvent(): void {
    this.resetCreateFormValidation();
    const logo = this.getEl('logo');

    // Каждый раз при открытии новой формы возвращаем корректные
    // начальные значения, чтобы данные предыдущей події не оставались.
    this.editingEventId = null;
    this.clearCreateEventForm();
    this.switchAppPage('create-page');

    if (logo) {
      logo.style.color = 'black';
    }

    const topbar = this.getEl('topbar');

    if (topbar) {
      topbar.className = 'topbar create-topbar';
    }
  }
  async openPublicPoster():
    Promise<void> {

    this.hide('entry-page');
    this.hide('authPage');
    this.hide('authHeader');
    this.hide('topbar');

    this.selectedPosterEvents = 'future';

    void this.loadPublicEventsFromServer();

    this.switchAppPage('poster-page');

    const posterPage = this.getEl('poster-page');
    posterPage?.classList.add('public-poster-view');

    this.show('publicPosterHeader', 'flex');
  }
  private parseLocalDateTime(
    dateValue: string,
    timeValue: string
  ): Date | null {

    if (!dateValue || !timeValue) {
      return null;
    }

    const [year, month, day] =
      dateValue.split('-').map(Number);

    const [hours, minutes] =
      timeValue.split(':').map(Number);

    const result = new Date(
      year,
      month - 1,
      day,
      hours,
      minutes,
      0,
      0
    );

    if (Number.isNaN(result.getTime())) {
      return null;
    }

    return result;
  }
  private setFieldInvalid(
    input: HTMLInputElement | null,
    invalid: boolean
  ): void {
    if (!input) {
      return;
    }

    if (invalid) {
      input.style.setProperty(
        'background-color',
        '#fff0f0',
        'important'
      );

      input.style.setProperty(
        'border',
        '2px solid #e53935',
        'important'
      );

      input.style.setProperty(
        'outline',
        'none',
        'important'
      );

      input.style.setProperty(
        'box-shadow',
        '0 0 0 1px rgba(229, 57, 53, 0.15)',
        'important'
      );
    } else {
      input.style.removeProperty('background-color');
      input.style.removeProperty('border');
      input.style.removeProperty('outline');
      input.style.removeProperty('box-shadow');
    }

    input.classList.toggle('input-invalid', invalid);
  }
  onPriceInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = input.value.trim().replace(',', '.');

    let message = '';

    if (!value) {
      message = 'Введіть вартість квитка.';
    } else if (!/^\d+(?:\.\d{1,2})?$/.test(value)) {
      message = 'Введіть число максимум із двома знаками після коми.';
    } else if (!Number.isFinite(Number(value)) || Number(value) <= 0) {
      message = 'Вартість повинна бути більше 0.';
    }

    this.setFieldInvalid(input, !!message);
    this.setFieldError(input, message);
  }

  onCapacityInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = input.value.trim();

    let message = '';

    if (!value) {
      message = 'Введіть місткість події.';
    } else if (!/^\d+$/.test(value)) {
      message = 'Місткість повинна бути цілим числом.';
    } else if (value.length > 8) {
      message = 'Максимальна місткість — 99 999 999.';
    } else if (Number(value) <= 0) {
      message = 'Місткість повинна бути більше 0.';
    }

    this.setFieldInvalid(input, !!message);
    this.setFieldError(input, message);
  }



  async submitEvent(): Promise<void> {
    const title = this.getEl<HTMLInputElement>('event-title');
    const startDate = this.getEl<HTMLInputElement>('event-start-date');
    const startTime = this.getEl<HTMLInputElement>('event-start-time');
    const endDate = this.getEl<HTMLInputElement>('event-end-date');
    const endTime = this.getEl<HTMLInputElement>('event-end-time');

    const addressInput = this.getEl<HTMLInputElement>('event-address');
    const description = this.getEl<HTMLTextAreaElement>('event-description');
    const capacityInput = this.getEl<HTMLInputElement>('event-capacity');
    const priceInput = this.getEl<HTMLInputElement>('ticket-price');
    const priceType = this.getEl<HTMLSelectElement>('event-price');

    const locationButton =
      document.querySelector<HTMLButtonElement>(
        '#create-page .location-select'
      );

    const locationContainer =
      locationButton?.closest('.event-field-row') as HTMLElement | null;

    const descriptionContainer =
      description?.closest('.description-card') as HTMLElement | null;
    const addressContainer =
      addressInput?.closest('.address-card') as HTMLElement | null;

    const coverCard =
      this.getEl<HTMLDivElement>('event-cover-card');

    const eventName = title?.value.trim() ?? '';
    const eventLocation = (this.selectedLocation ?? '').trim();
    const addressValue = addressInput?.value.trim() ?? '';
    const descriptionValue = description?.value.trim() ?? '';

    const isPaid = priceType?.value === 'paid';

    let hasErrors = false;

    // =========================
    // VALIDATION HELPERS
    // =========================

    const markInvalid = (
      input: HTMLInputElement | null,
      invalid: boolean,
      message: string
    ): void => {
      if (invalid) {
        hasErrors = true;
      }

      this.setFieldInvalid(input, invalid);
      this.setFieldError(input, invalid ? message : '');
    };

    const markElementInvalid = (
      element: HTMLElement | null,
      invalid: boolean
    ): void => {
      if (invalid) {
        hasErrors = true;
      }

      element?.classList.toggle('input-invalid', invalid);
    };

    // =========================
    // REQUIRED FIELDS
    // =========================

    // Название события.
    markInvalid(
      title,
      !title || eventName.length === 0,
      'Введіть назву події.'
    );

    // Дата и время начала.
    markInvalid(
      startDate,
      !startDate || !startDate.value,
      'Оберіть дату початку події.'
    );

    markInvalid(
      startTime,
      !startTime || !startTime.value,
      'Оберіть час початку події.'
    );

    // Дата и время завершения.
    markInvalid(
      endDate,
      !endDate || !endDate.value,
      'Оберіть дату завершення події.'
    );

    markInvalid(
      endTime,
      !endTime || !endTime.value,
      'Оберіть час завершення події.'
    );

    // Локация.
    markElementInvalid(
      locationContainer,
      eventLocation.length === 0
    );

    // Адрес.
    // Адрес — подсвечиваем всю карточку.
    markElementInvalid(
      addressContainer,
      !addressInput || addressValue.length === 0
    );

    // Описание.
    markElementInvalid(
      descriptionContainer,
      !description || descriptionValue.length === 0
    );

    // Изображение.
    const hasImage =
      typeof this.eventImageUrl === 'string' &&
      this.eventImageUrl.trim().length > 0;

    if (!hasImage) {
      hasErrors = true;
    }

    coverCard?.classList.toggle(
      'cover-invalid',
      !hasImage
    );

    // =========================
    // DATE AND TIME VALIDATION
    // =========================

    const eventStartDate =
      startDate?.value && startTime?.value
        ? this.parseLocalDateTime(
          startDate.value,
          startTime.value
        )
        : null;

    const eventEndDate =
      endDate?.value && endTime?.value
        ? this.parseLocalDateTime(
          endDate.value,
          endTime.value
        )
        : null;

    if (
      startDate?.value &&
      startTime?.value &&
      !eventStartDate
    ) {
      markInvalid(
        startDate,
        true,
        'Некоректна дата початку події.'
      );

      markInvalid(
        startTime,
        true,
        'Перевірте час початку події.'
      );
    }

    if (
      endDate?.value &&
      endTime?.value &&
      !eventEndDate
    ) {
      markInvalid(
        endDate,
        true,
        'Некоректна дата завершення події.'
      );

      markInvalid(
        endTime,
        true,
        'Перевірте час завершення події.'
      );
    }

    // Конец события должен быть позже начала.
    if (eventStartDate && eventEndDate) {
      if (
        eventEndDate.getTime() <=
        eventStartDate.getTime()
      ) {
        markInvalid(
          endDate,
          true,
          'Дата завершення повинна бути пізніше дати початку.'
        );

        markInvalid(
          endTime,
          true,
          'Час завершення повинен бути пізніше часу початку.'
        );
      }
    }

    // =========================
    // CAPACITY VALIDATION
    // =========================

    const capacityValue =
      capacityInput?.value.trim() ?? '';

    const capacityValid =
      /^\d{1,8}$/.test(capacityValue) &&
      Number.isInteger(Number(capacityValue)) &&
      Number(capacityValue) > 0;

    markInvalid(
      capacityInput,
      !capacityValid,
      !capacityValue
        ? 'Введіть місткість події.'
        : 'Місткість повинна бути цілим числом від 1 до 99 999 999.'
    );

    const capacity = capacityValid
      ? Number(capacityValue)
      : null;

    // =========================
    // PRICE VALIDATION
    // =========================

    let price = 0;

    if (isPaid) {
      const priceValue =
        priceInput?.value.trim().replace(',', '.') ?? '';

      const priceValid =
        /^\d+(?:\.\d{1,2})?$/.test(priceValue) &&
        Number.isFinite(Number(priceValue)) &&
        Number(priceValue) > 0;

      markInvalid(
        priceInput,
        !priceValid,
        !priceValue
          ? 'Введіть вартість квитка.'
          : 'Ціна повинна бути більше 0 і містити максимум два знаки після коми.'
      );

      if (priceValid) {
        price = Number(priceValue);
      }
    } else {
      this.setFieldInvalid(priceInput, false);
      this.setFieldError(priceInput, '');
    }

    // Не сохраняем событие при наличии ошибок.
    if (hasErrors) {
      return;
    }

    // =========================
    // COMMON DATA
    // =========================

    const eventStartValue =
      `${startDate!.value}T${startTime!.value}`;

    const eventEndValue =
      `${endDate!.value}T${endTime!.value}`;

    const eventAddress = addressValue;
    const eventDescription = descriptionValue;

    const eventTimezone =
      this.editingEventId !== null
        ? (
          this.events.find(
            item => item.id === this.editingEventId
          )?.timezone ?? 'Europe/Warsaw'
        )
        : 'Europe/Warsaw';

    const approvalRequired = false;

    // =========================
    // EDIT MODE
    // =========================

    if (this.editingEventId !== null) {
      const eventId = this.editingEventId;

      const wasPublished =
        this.events.find(
          item => item.id === eventId
        )?.published ?? false;

      try {
        await this.updateEventOnServer(
          eventId,
          {
            eventName,

            startTime: eventStartValue,
            endTime: eventEndValue,

            location: eventLocation,
            address: eventAddress,
            description: eventDescription,

            timezone: eventTimezone,

            capacity,
            approvalRequired,

            price,
            currency: this.ticketCurrency,

            imageUrl: this.eventImageUrl
          }
        );

        if (this.eventPublished !== wasPublished) {
          await this.setEventPublishedOnServer(
            eventId,
            this.eventPublished
          );
        }

        await this.loadEventsFromServer();

        this.addNotification(
          'event_changed',
          'Подію змінено',
          `Подію "${eventName}" було змінено.`,
          eventId
        );

        if (eventEndDate!.getTime() < Date.now()) {
          this.selectedEvents = 'past';
        } else {
          this.selectedEvents = 'future';
        }

        this.editingEventId = null;

        this.clearCreateEventForm();

        this.openEvents();

      } catch (error) {
        console.error(
          'Update event error:',
          error
        );

        alert(
          error instanceof Error
            ? error.message
            : 'Не вдалося змінити подію.'
        );
      }

      return;
    }

    // =========================
    // CREATE MODE
    // =========================

    try {
      const createdEvent =
        await this.createEventOnServer({
          eventName,

          startTime: eventStartValue,
          endTime: eventEndValue,

          location: eventLocation,
          address: eventAddress,
          description: eventDescription,

          timezone: eventTimezone,

          capacity,
          approvalRequired,

          price,
          currency: this.ticketCurrency,

          imageUrl: this.eventImageUrl
        });

      if (this.eventPublished) {
        await this.setEventPublishedOnServer(
          createdEvent.id,
          true
        );
      }

      await this.loadEventsFromServer();

      if (eventEndDate!.getTime() < Date.now()) {
        this.selectedEvents = 'past';
      } else {
        this.selectedEvents = 'future';
      }

      this.clearCreateEventForm();

      this.openEvents();

    } catch (error) {
      console.error(
        'Create event error:',
        error
      );

      alert(
        error instanceof Error
          ? error.message
          : 'Не вдалося створити подію.'
      );
    }
  }

  private setFieldError(
    input: HTMLInputElement | null,
    message: string
  ): void {
    if (!input) {
      return;
    }

    const wrapper = input.closest(
      '.price-selects, .capacity-wrapper'
    ) as HTMLElement | null;

    if (!wrapper) {
      return;
    }

    let errorElement = wrapper.querySelector(
      '.field-error-message'
    ) as HTMLSpanElement | null;

    if (!message) {
      errorElement?.remove();
      return;
    }

    if (!errorElement) {
      errorElement = document.createElement('span');
      errorElement.className = 'field-error-message';
      wrapper.appendChild(errorElement);
    }

    errorElement.textContent = message;

    Object.assign(errorElement.style, {
      display: 'block',
      width: 'min(320px, 100%)',
      maxWidth: 'none',
      boxSizing: 'border-box',
      margin: '7px 0 12px',
      padding: '0',
      color: '#e53935',
      fontSize: '15px',
      fontWeight: '600',
      lineHeight: '1.5',
      whiteSpace: 'normal',
      overflow: 'visible',
      overflowWrap: 'break-word',
      textAlign: 'left'
    });
  }


  getNotificationRecipients(): string[] {
    const recipients: string[] = []
    for (const user of this.registeredUsers) {
      if (user.email !== this.currentEmail) {
        recipients.push(user.email);
      }
    }

    return recipients;
  }
  async submitEventReview(
    id: string
  ): Promise<void> {
    const event = this.findEventById(id);
    if (!event) {
      alert('Подію не знайдено.');
      return;
    }
    if (!this.requireLoginFromPublicPoster()) {
      return;
    }
    if (!this.isEventFinished(event)) {
      alert(
        'Відгук можна залишити тільки після завершення події.'
      );
      return;
    }
    const ratingValue =
      prompt(
        'Оцініть подію від 1 до 5:'
      );
    if (ratingValue === null) {
      return;
    }
    const rating =
      Number(ratingValue);
    if (
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      alert(
        'Оцінка повинна бути цілим числом від 1 до 5.'
      );
      return;
    }
    const comment =
      prompt(
        'Напишіть свій відгук:'
      );
    if (comment === null) {
      return;
    }
    const trimmedComment =
      comment.trim();
    if (!trimmedComment) {
      alert(
        'Відгук не може бути порожнім.'
      );
      return;
    }
    if (trimmedComment.length > 500) {
      alert(
        'Відгук не може містити більше 500 символів.'
      );
      return;
    }
    try {
      await this.postJson(
        `/events/${id}/reviews`,
        {
          rating,
          comment: trimmedComment
        }
      );
      alert(
        'Відгук успішно додано.'
      );
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : 'Не вдалося додати відгук.'
      );
    }
  }
  private isEventFinished(
    event: EventData
  ): boolean {

    const eventEnd =
      new Date(event.event_end_time);

    if (Number.isNaN(eventEnd.getTime())) {
      return false;
    }

    return eventEnd.getTime() < Date.now();
  }
  create_an_event(): void {
    this.hide('entry-page');
    this.switchAppPage('create-page');
  }
  async publishEvent(
    id: string
  ): Promise<void> {
    const event =
      this.events.find(
        item => item.id === id
      );
    if (!event) {
      return;
    }
    try {
      const updatedEvent =
        await this.publishEventOnServer(
          id
        );
      event.published =
        updatedEvent.published ??
        true;
      if (this.editingEventId === id) {
        this.eventPublished = true;
      }
      event.publishCount++;
      this.events = [
        ...this.events
      ]
      const existingIndex =
        this.publicEvents.findIndex(
          item => item.id === event.id
        );
      const posterEvent: EventData = {
        ...event
      };
      if (existingIndex >= 0) {
        this.publicEvents = [
          ...this.publicEvents.slice(
            0,
            existingIndex
          ),
          posterEvent,
          ...this.publicEvents.slice(
            existingIndex + 1
          )
        ];
      } else {
        this.publicEvents = [
          ...this.publicEvents,
          posterEvent
        ];
      }
      this.cdr.detectChanges();
      this.addNotification(
        'event_published',
        'Подію опубліковано',
        `Подія "${event.event_name}" опублікована.`,
        event.id
      );
      alert(
        `Подію "${event.event_name}" опубліковано.`
      );
    } catch (error) {
      console.error(
        'Publish event error:',
        error
      );
      alert(
        error instanceof Error
          ? error.message
          : 'Не вдалося опублікувати подію.'
      );
    }
  }
  announceEvent(id: string): void {
    const event = this.events.find(item => item.id === id)
    if (!event) return;
    //const recipients = this.getNotificationRecipients()
    event.announced = true
    event.announceCount++;
    this.events = [...this.events]
    this.addNotification('event_announced',
      'Подію анонсовано',
      `Подія "${event.event_name}" анонсована.`,
      event.id)
    alert(
      `Подію "${event.event_name}" анонсовано. Кількість публікацій: ${event.announceCount}.`
    );
  }
  toggleManageMenu(
    eventId: string,
    domEvent: MouseEvent
  ): void {
    domEvent.stopPropagation();

    this.manageMenuEventId =
      this.manageMenuEventId === eventId
        ? null
        : eventId;
  }

  handleManageAction(
    action: 'publish' | 'edit' | 'delete',
    eventId: string,
    domEvent: MouseEvent
  ): void {
    domEvent.stopPropagation();
    this.manageMenuEventId = null;

    if (action === 'publish') {
      void this.publishEvent(eventId);
      return;
    }

    if (action === 'edit') {
      this.editEvent(eventId);
      return;
    }

    this.deleteEvent(eventId);
  }

  onPublishAction(event: Event, id: string): void {
    const select = event.target as HTMLSelectElement;
    if (select.value === 'publish') {
      this.publishEvent(id);
    }
    if (select.value === 'announce') {
      this.announceEvent(id);
    }
    if (select.value === 'edit') {
      this.editEvent(id);
    }
    if (select.value === 'delete') {
      this.deleteEvent(id);
    }
    select.value = '';
  }
  nextSlide(): void {
    this.currentSlide = (this.currentSlide + 1) % this.slides.length;
    //this.updateSlide();
  }
  previousSlide(): void {
    this.currentSlide = (this.currentSlide - 1 + this.slides.length) % this.slides.length;
    //this.updateSlide();
  }
  private clearCreateEventForm(): void {

    const ids = [
      'event-title',
      'event-start-date',
      'event-start-time',
      'event-end-date',
      'event-end-time',
      'event-address',
      'event-location',
      'event-description'
    ];


    ids.forEach(id => {

      const el =
        this.getEl<
          HTMLInputElement |
          HTMLTextAreaElement
        >(id);

      if (el) {

        el.value = '';
      }

    });


    this.selectedLocation = '';

    this.isPaidEvent = false;
    this.eventPublished = false;

    this.ticketCurrency = 'PLN';

    const priceType =
      this.getEl<HTMLSelectElement>('event-price');

    if (priceType) {
      priceType.value = 'free';
    }

    const capacityInput =
      this.getEl<HTMLInputElement>('event-capacity');

    if (capacityInput) {
      capacityInput.value = '20';
    }

    this.eventImageFile = null;

    this.eventImageUrl = null;
  }


  /* ==============================
     CARD HELPERS
  ============================== */

  private getEventDateTimeParts(
    value: string,
    timezone: string = 'Europe/Warsaw'
  ): {
    year: string;
    month: string;
    day: string;
    hour: string;
    minute: string;
  } | null {

    if (!value) {
      return null;
    }

    /*
      A value without Z / UTC offset is already a local date-time.
      Keep its entered clock time exactly as-is.
    */
    const localValueMatch =
      value.match(
        /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/
      );

    if (localValueMatch) {
      return {
        year: localValueMatch[1],
        month: localValueMatch[2],
        day: localValueMatch[3],
        hour: localValueMatch[4],
        minute: localValueMatch[5]
      };
    }


    const date =
      new Date(value);

    if (Number.isNaN(date.getTime())) {
      return null;
    }


    const getParts =
      (timeZone: string) => {

        const formatter =
          new Intl.DateTimeFormat(
            'en-CA',
            {
              timeZone,
              year: 'numeric',
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
              hourCycle: 'h23'
            }
          );

        const parts =
          formatter.formatToParts(date);

        const part =
          (type: Intl.DateTimeFormatPartTypes): string =>
            parts.find(
              item => item.type === type
            )?.value ?? '';

        return {
          year: part('year'),
          month: part('month'),
          day: part('day'),
          hour: part('hour'),
          minute: part('minute')
        };
      };


    try {
      return getParts(
        timezone || 'Europe/Warsaw'
      );
    } catch {
      return getParts(
        'Europe/Warsaw'
      );
    }
  }


  formatEventDateTime(
    value: string,
    timezone: string = 'Europe/Warsaw'
  ): string {

    const parts =
      this.getEventDateTimeParts(
        value,
        timezone
      );

    if (!parts) {
      return value;
    }

    return (
      `${parts.year}-${parts.month}-${parts.day} ` +
      `${parts.hour}:${parts.minute}`
    );
  }


  private getEventDateInputValue(
    value: string,
    timezone: string = 'Europe/Warsaw'
  ): string {

    const parts =
      this.getEventDateTimeParts(
        value,
        timezone
      );

    if (!parts) {
      return '';
    }

    return (
      `${parts.year}-${parts.month}-${parts.day}`
    );
  }


  private getEventTimeInputValue(
    value: string,
    timezone: string = 'Europe/Warsaw'
  ): string {

    const parts =
      this.getEventDateTimeParts(
        value,
        timezone
      );

    if (!parts) {
      return '';
    }

    return (
      `${parts.hour}:${parts.minute}`
    );
  }


  getEventTime(
    event: EventData
  ): string {

    const parts =
      this.getEventDateTimeParts(
        event.event_start_time,
        event.timezone
      );

    if (!parts) {
      return '';
    }

    return (
      `${parts.hour}:${parts.minute}`
    );
  }


  getEventDay(
    event: EventData
  ): string {

    const timezone =
      event.timezone ||
      'Europe/Warsaw';

    const eventParts =
      this.getEventDateTimeParts(
        event.event_start_time,
        timezone
      );

    if (!eventParts) {
      return '';
    }


    const formatDateKey =
      (date: Date): string => {

        try {
          const formatter =
            new Intl.DateTimeFormat(
              'en-CA',
              {
                timeZone: timezone,
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
              }
            );

          const parts =
            formatter.formatToParts(date);

          const part =
            (type: Intl.DateTimeFormatPartTypes): string =>
              parts.find(
                item => item.type === type
              )?.value ?? '';

          return (
            `${part('year')}-${part('month')}-${part('day')}`
          );

        } catch {

          const formatter =
            new Intl.DateTimeFormat(
              'en-CA',
              {
                timeZone: 'Europe/Warsaw',
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
              }
            );

          const parts =
            formatter.formatToParts(date);

          const part =
            (type: Intl.DateTimeFormatPartTypes): string =>
              parts.find(
                item => item.type === type
              )?.value ?? '';

          return (
            `${part('year')}-${part('month')}-${part('day')}`
          );
        }
      };


    const eventDateKey =
      `${eventParts.year}-${eventParts.month}-${eventParts.day}`;

    const now =
      new Date();

    if (
      eventDateKey ===
      formatDateKey(now)
    ) {
      return 'Сьогодні';
    }


    const tomorrow =
      new Date(
        now.getTime() +
        24 * 60 * 60 * 1000
      );

    if (
      eventDateKey ===
      formatDateKey(tomorrow)
    ) {
      return 'Завтра';
    }


    const eventDate =
      new Date(
        `${eventParts.year}-${eventParts.month}-${eventParts.day}T12:00:00`
      );

    return new Intl.DateTimeFormat(
      'uk-UA',
      {
        day: 'numeric',
        month: 'long'
      }
    ).format(eventDate);
  }


  getEventWeekday(
    event: EventData
  ): string {

    const date =
      new Date(
        event.event_start_time
      );

    if (Number.isNaN(date.getTime())) {

      const parts =
        this.getEventDateTimeParts(
          event.event_start_time,
          event.timezone
        );

      if (!parts) {
        return '';
      }

      const localDate =
        new Date(
          `${parts.year}-${parts.month}-${parts.day}T12:00:00`
        );

      return new Intl.DateTimeFormat(
        'uk-UA',
        {
          weekday: 'long'
        }
      ).format(localDate);
    }


    try {

      return new Intl.DateTimeFormat(
        'uk-UA',
        {
          weekday: 'long',
          timeZone:
            event.timezone ||
            'Europe/Warsaw'
        }
      ).format(date);

    } catch {

      return new Intl.DateTimeFormat(
        'uk-UA',
        {
          weekday: 'long',
          timeZone:
            'Europe/Warsaw'
        }
      ).format(date);
    }
  }


  manageEvent(
    id: string
  ): void {

    this.selectedEventId = id;

    console.log(
      'Manage event:',
      id
    );
  }
  openRegistrationSettings(eventId: string): void {
    const event = this.events.find(item => item.id === eventId)
    if (!event) {
      return
    }
    this.selectedRegistrationSettingsEventId = eventId;
    this.editingRegistrationFields = event.registrationFields.map(field => ({ ...field }))
    const overlay = this.getEl('registration-settings-overlay')
    if (overlay) {
      overlay.style.display = 'flex'
    }
  }
  closeRegistrationSettings(): void {
    const overlay = this.getEl('registration-settings-overlay')
    if (overlay) {
      overlay.style.display = 'none'
    }
    this.selectedRegistrationSettingsEventId = null;
    this.editingRegistrationFields = [];
  }
  toggleRegistrationFieldRequired(fieldId: string, event: Event): void {
    const input = event.target as HTMLInputElement;
    const field = this.editingRegistrationFields.find(item => item.id === fieldId)
    if (!field) {
      return;
    }
    field.required = input.checked;
  }
  toggleRegistrationFieldEnabled(
    fieldId: string,
    event: Event
  ): void {

    const input = event.target as HTMLInputElement;

    const field =
      this.editingRegistrationFields.find(
        item => item.id === fieldId
      );

    if (!field) {
      return;
    }

    field.enabled = input.checked;

    if (!field.enabled) {
      field.required = false;
    }
  }
  saveRegistrationSettings(): void {
    if (!this.selectedRegistrationSettingsEventId) {
      return;
    }
    const event = this.events.find(
      item =>
        item.id ===
        this.selectedRegistrationSettingsEventId
    );

    if (!event) {
      return;
    }

    event.registrationFields =
      this.editingRegistrationFields.map(field => ({
        ...field
      }));

    this.closeRegistrationSettings();
  }
  getRegistrationFieldTypeName(
    type: RegistrationField['type']
  ): string {

    switch (type) {

      case 'email':
        return 'Email';

      case 'tel':
        return 'Телефон';

      case 'textarea':
        return 'Текстове поле';

      default:
        return 'Текст';
    }
  }
  registerForEvent(id: string): void {

    const event = this.findEventById(id);

    if (!event) {
      alert('Подію не знайдено.');
      return;
    }

    if (!this.requireLoginFromPublicPoster()) {
      return;
    }

    if (this.isEventFull(event)) {
      alert(`Подія "${event.event_name}" вже заповнена.`);
      return;
    }

    this.selectedRegistrationEventId = id;

    const eventName =
      this.getEl('registration-event-name');

    if (eventName) {
      eventName.textContent = event.event_name;
    }

    const overlay =
      this.getEl('registration-form-overlay');

    if (overlay) {
      overlay.style.display = 'flex';
    }
  }

  get selectedRegistrationEvent(): EventData | null {

    if (!this.selectedRegistrationEventId) {
      return null;
    }

    return this.findEventById(
      this.selectedRegistrationEventId
    );
  }
  closeRegistrationForm(): void {

    const overlay = this.getEl('registration-form-overlay');

    if (overlay) {
      overlay.style.display = 'none';
    }

    this.selectedRegistrationEventId = null;
  }
  async openCalendars(): Promise<void> {

    this.switchAppPage('calendars-page');

    const topbar =
      this.getEl('topbar');
    const logo = this.getEl('logo');

    if (topbar) {
      topbar.className =
        'topbar events-topbar';
    }
    if (logo) {
      logo.style.color = 'white';
    }

    this.authToken =
      this.authToken ??
      localStorage.getItem('eventhub-token');

    if (!this.authToken) {
      this.calendars = [];
      this.calendarsLoadError = 'Спочатку увійдіть в акаунт.';
      this.cdr.detectChanges();
      return;
    }

    await this.loadCalendarsFromServer();
  }
  openEvents(): void {
    this.switchAppPage('events-page');
    const topbar = this.getEl('topbar')
    const logo = this.getEl('logo')
    if (topbar) {
      topbar.className = 'topbar events-topbar'
    }
    if (logo) {
      logo.style.color = 'white'
    }
  }
  get calendarList(): CalendarData[] {
    return this.calendars;
  }
  toggleNotifications(): void {
    const panel = this.getEl('notificationsPanel');

    if (!panel) {
      return;
    }

    if (panel.style.display === 'none') {
      this.renderNotifications();

      panel.style.display = 'block';
      panel.style.visibility = 'visible';
    } else {
      panel.style.display = 'none';
      panel.style.visibility = 'hidden';
    }
  }
  get unreadNotificationsCount(): number {
    return this.notifications.filter(
      notification => !notification.read
    ).length;
  }
  private updateNotificationBadge(): void {
    const badge = this.getEl('notificationBadge');

    if (!badge) {
      return;
    }

    const unreadCount =
      this.notifications.filter(
        notification => !notification.read
      ).length;

    if (unreadCount === 0) {
      badge.style.display = 'none';
      badge.textContent = '';
      return;
    }

    badge.style.display = 'flex';
    badge.textContent =
      unreadCount > 99
        ? '99+'
        : unreadCount.toString();
  }
  private renderNotifications(): void {
    const list = this.getEl('notificationsList');

    if (!list) {
      return;
    }

    list.innerHTML = '';

    if (this.notifications.length === 0) {
      list.innerHTML = `
      <div class="notification-empty">
        Немає сповіщень
      </div>
    `;

      return;
    }

    this.notifications.forEach(notification => {

      const item =
        document.createElement('div');

      item.className =
        notification.read
          ? 'notification-item'
          : 'notification-item unread';

      item.innerHTML = `
      <div class="notification-title">
        ${notification.title}
      </div>

      <div class="notification-message">
        ${notification.message}
      </div>

      <div class="notification-date">
        ${this.formatNotificationDate(
        notification.createdAt
      )}
      </div>
    `;

      item.addEventListener('click', () => {
        this.markNotificationRead(notification.id);
      });

      list.appendChild(item);
    });
  }
  private formatNotificationDate(
    date: string
  ): string {

    return new Intl.DateTimeFormat(
      'uk-UA',
      {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }
    ).format(new Date(date));
  }
  private markNotificationRead(
    id: string
  ): void {

    const notification =
      this.notifications.find(
        item => item.id === id
      );

    if (!notification) {
      return;
    }

    notification.read = true;

    this.updateNotificationBadge();
    this.renderNotifications();
  }
  markAllNotificationsRead(): void {

    this.notifications.forEach(
      notification => {
        notification.read = true;
      }
    );

    this.updateNotificationBadge();
    this.renderNotifications();
  }
  async deleteEvent(
    id: string
  ): Promise<void> {
    const event =
      this.events.find(
        item => item.id === id
      );
    if (!event) {
      return;
    }
    const confirmed =
      confirm(
        `Ви дійсно хочете видалити подію "${event.event_name}"?`
      );
    if (!confirmed) {
      return;
    }
    try {
      await this.deleteEventOnServer(
        id
      );
      this.events =
        this.events.filter(
          item => item.id !== id
        );
      this.publicEvents =
        this.publicEvents.filter(
          item => item.id !== id
        );
      this.waitingListRequests =
        this.waitingListRequests.filter(
          request =>
            request.eventId !== id
        );
      if (
        this.selectedEventId === id
      ) {
        this.selectedEventId = null;
      }
      if (
        this.selectedRegistrationEventId === id
      ) {
        this.selectedRegistrationEventId = null;
      }
      if (
        this.selectedRegistrationSettingsEventId === id
      ) {
        this.selectedRegistrationSettingsEventId = null;
      }
      if (
        this.selectedWaitingListEventId === id
      ) {
        this.selectedWaitingListEventId = null;
      }
      if (
        this.selectedOrganizerWaitingListEventId === id
      ) {
        this.selectedOrganizerWaitingListEventId = null;
      }
      if (
        this.selectedParticipantsEventId === id
      ) {
        this.selectedParticipantsEventId = null;
      }
      this.cdr.detectChanges();
      this.addNotification(
        'event_deleted',
        'Подію видалено',
        `Подію "${event.event_name}" було видалено.`,
        id
      );
      alert(
        'Подію успішно видалено.'
      );
    } catch (error) {
      console.error(
        '[DELETE EVENT ERROR]',
        error
      );
      alert(
        error instanceof Error
          ? error.message
          : 'Не вдалося видалити подію.'
      );
    }
  }
  async editEvent(
    id: string
  ): Promise<void> {
    const event =
      this.events.find(
        item => item.id === id
      );
    if (!event) {
      alert(
        'Подію не знайдено.'
      );
      return;
    }
    this.editingEventId = id;
    this.switchAppPage('create-page');
    this.selectedLocation =
      event.location ?? '';
    this.ticketCurrency =
      event.currency ?? 'PLN';
    this.isPaidEvent =
      (event.price ?? 0) > 0;
    this.eventPublished =
      event.published ?? false;
    this.eventImageUrl =
      event.imageUrl ?? null;
    this.eventImageFile =
      null;
    this.cdr.detectChanges();
    const eventName =
      this.getEl<HTMLInputElement>(
        'event-title'
      );
    const startDate =
      this.getEl<HTMLInputElement>(
        'event-start-date'
      );
    const startTime =
      this.getEl<HTMLInputElement>(
        'event-start-time'
      );
    const endDate =
      this.getEl<HTMLInputElement>(
        'event-end-date'
      );
    const endTime =
      this.getEl<HTMLInputElement>(
        'event-end-time'
      );
    const address =
      this.getEl<HTMLInputElement>(
        'event-address'
      );
    const description =
      this.getEl<HTMLTextAreaElement>(
        'event-description'
      );
    const capacity =
      this.getEl<HTMLInputElement>(
        'event-capacity'
      );
    const priceType =
      this.getEl<HTMLSelectElement>(
        'event-price'
      );
    const priceInput =
      this.getEl<HTMLInputElement>(
        'ticket-price'
      );
    if (eventName) {
      eventName.value =
        event.event_name ?? '';
    }
    if (startDate) {
      startDate.value =
        this.getEventDateInputValue(
          event.event_start_time,
          event.timezone
        );
    }
    if (startTime) {
      startTime.value =
        this.getEventTimeInputValue(
          event.event_start_time,
          event.timezone
        );
    }
    if (endDate) {
      endDate.value =
        this.getEventDateInputValue(
          event.event_end_time,
          event.timezone
        );
    }
    if (endTime) {
      endTime.value =
        this.getEventTimeInputValue(
          event.event_end_time,
          event.timezone
        );
    }
    if (address) {
      address.value =
        event.address ?? '';
    }
    if (description) {
      description.value =
        event.description ?? '';
    }
    if (capacity) {
      capacity.value =
        event.capacity !== null
          ? String(event.capacity)
          : '';
    }
    if (priceType) {
      priceType.value =
        this.isPaidEvent
          ? 'paid'
          : 'free';
    }
    if (
      this.isPaidEvent &&
      priceInput
    ) {
      priceInput.value =
        String(
          event.price ?? 0
        );
    }
    this.cdr.detectChanges();
  }
  private loadLocalUsers(): void {
    if (!isPlatformBrowser(this.platformId)) {
      this.registeredUsers = [];
      return;
    }

    const data = localStorage.getItem(this.usersStorageKey);

    if (!data) {
      this.registeredUsers = [];
      return;
    }

    try {
      this.registeredUsers = JSON.parse(data);
    } catch {
      this.registeredUsers = [];
    }
  }
  isEventFull(event: EventData): boolean {
    if (event.capacity === null) {
      return false;
    }

    return event.participants >= event.capacity;
  }
  async submitRegistrationForm(): Promise<void> {
    if (!this.selectedRegistrationEventId) {
      return;
    }
    const event = this.findEventById(
      this.selectedRegistrationEventId
    );
    if (!event) {
      alert('Подію не знайдено.');
      return;
    }
    if (!this.requireLoginFromPublicPoster()) {
      return;
    }
    if (this.isEventFull(event)) {
      alert(`Подія "${event.event_name}" вже заповнена.`);
      this.closeRegistrationForm();
      return;
    }
    const values: Record<string, string> = {};
    for (const field of event.registrationFields) {
      if (!field.enabled) {
        continue;
      }
      const element = this.getEl<
        HTMLInputElement | HTMLTextAreaElement
      >('registration-' + field.id);
      const value = element?.value.trim() ?? '';
      if (field.required && !value) {
        alert(`Заповніть поле "${field.label}".`);
        element?.focus();
        return;
      }
      if (
        field.type === 'email' &&
        value &&
        !this.email(value)
      ) {
        alert('Введіть коректний email.');
        element?.focus();
        return;
      }
      values[field.id] = value;
    }
    const registrationData = {
      name: values['name'] || this.currentUser || '',
      email: values['email'] || this.currentEmail || '',
      phone: values['phone'] || null,
      comment: values['comment'] || null
    };
    try {
      const response =
        await this.postJson<RegistrationResponse>(
          `/events/${event.id}/register`,
          registrationData
        );
      const registration: RegistrationData = {
        user: this.currentUser ?? '',
        name: response.registration.name,
        email: response.registration.email,
        phone: response.registration.phone ?? '',
        comment: response.registration.comment ?? '',
        registeredAt: response.registration.registeredAt
      };
      const newCount = event.participants + 1;
      const appendRegistration = (list: EventData[]): EventData[] =>
        list.map(item => {
          if (item.id !== event.id) {
            return item;
          }
          return {
            ...item,
            participants: newCount,
            registrations: [
              ...item.registrations,
              registration
            ]
          };
        });
      this.events = appendRegistration(this.events);
      this.publicEvents = appendRegistration(this.publicEvents);
      this.addNotification(
        'registration',
        'Нова реєстрація',
        `Користувач ${registration.name || registration.email || 'учасник'}
        зареєструвався на подію "${event.event_name}".`,
        event.id
      );
      this.closeRegistrationForm();
      alert(
        'Дякую за реєстрацію на подію.'
      );
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : 'Не вдалося зареєструватися на подію.'
      );
    }
  }
  onPriceTypeChange(event: Event): void {

    const select = event.target as HTMLSelectElement;

    this.isPaidEvent = select.value === 'paid';

    if (!this.isPaidEvent) {
      this.ticketCurrency = 'PLN';
      return;
    }

    // Поле ціни створюється через @if, тому чекаємо один цикл
    // оновлення Angular і задаємо початкове значення, якщо поле порожнє.
    this.cdr.detectChanges();

    const priceInput =
      this.getEl<HTMLInputElement>('ticket-price');

    if (priceInput && priceInput.value.trim() === '') {
      priceInput.value = '0.00';
    }
  }

  onEventPublishedChange(event: Event): void {
    const input = event.target as HTMLInputElement;

    // Перемикач працює однаково і під час створення, і під час редагування.
    // Фактичний статус зберігається на backend після натискання
    // «Створити подію» або «Зберегти».
    this.eventPublished = input.checked;
  }

  onCurrencyChange(event: Event): void {
    const select = event.target as HTMLSelectElement;

    // Валюта змінюється тільки як позначення ціни.
    // Значення ціни не конвертується і не перераховується.
    this.ticketCurrency = select.value;
  }

  async openPoster(): Promise<void> {

    this.selectedPosterEvents = 'future';

    // Сначала полностью загружаем опубликованные мероприятия
    await this.loadPublicEventsFromServer();

    this.hide('publicPosterHeader');

    const posterPage = this.getEl('poster-page');
    posterPage?.classList.remove('public-poster-view');

    this.switchAppPage('poster-page');

    const topbar = this.getEl('topbar');

    if (topbar) {
      topbar.className = 'topbar events-topbar';
      topbar.style.display = 'flex';
      topbar.style.visibility = 'visible';
    }

    this.cdr.detectChanges();
  }

  openWaitingListForm(eventId: string): void {

    const event = this.findEventById(eventId);

    if (!event) {
      return;
    }

    this.selectedWaitingListEventId = eventId;

    const eventName =
      this.getEl('waiting-list-event-name');

    if (eventName) {
      eventName.textContent = event.event_name;
    }

    const email =
      this.getEl<HTMLInputElement>('waiting-list-email');

    if (email && this.currentEmail) {
      email.value = this.currentEmail;
    }

    const message =
      this.getEl<HTMLTextAreaElement>('waiting-list-message');

    if (message) {
      message.value = '';
    }

    const overlay =
      this.getEl('waiting-list-form-overlay');

    if (overlay) {
      overlay.style.display = 'flex';
    }
  }


  closeWaitingListForm(): void {

    const overlay =
      this.getEl('waiting-list-form-overlay');

    if (overlay) {
      overlay.style.display = 'none';
    }

    this.selectedWaitingListEventId = null;
  }


  submitWaitingListRequest(): void {

    if (!this.selectedWaitingListEventId) {
      return;
    }

    const event = this.findEventById(
      this.selectedWaitingListEventId
    );

    if (!event) {
      return;
    }

    const emailInput =
      this.getEl<HTMLInputElement>('waiting-list-email');

    const messageInput =
      this.getEl<HTMLTextAreaElement>('waiting-list-message');

    const email =
      emailInput?.value.trim() ?? '';

    const message =
      messageInput?.value.trim() ?? '';

    if (!email) {
      alert('Введіть email.');
      emailInput?.focus();
      return;
    }

    if (!this.email(email)) {
      alert('Введіть коректний email.');
      emailInput?.focus();
      return;
    }

    if (!message) {
      alert('Введіть повідомлення організатору.');
      messageInput?.focus();
      return;
    }

    const request: WaitingListRequest = {
      id: this.generateId(),
      eventId: event.id,
      user: this.currentUser ?? '',
      email,
      message,
      createdAt: new Date().toISOString()
    };

    this.waitingListRequests.push(request);

    this.waitingListRequests = [
      ...this.waitingListRequests
    ];

    this.closeWaitingListForm();

    alert(
      `Ваш запит до списку очікування події "${event.event_name}" надіслано організатору.`
    );
  }
  getWaitingListCount(eventId: string): number {
    return this.waitingListRequests.filter(
      request => request.eventId === eventId
    ).length;
  }


  get organizerWaitingListRequests(): WaitingListRequest[] {

    if (!this.selectedOrganizerWaitingListEventId) {
      return [];
    }

    return this.waitingListRequests.filter(
      request =>
        request.eventId ===
        this.selectedOrganizerWaitingListEventId
    );
  }


  get organizerWaitingListEvent(): EventData | null {

    if (!this.selectedOrganizerWaitingListEventId) {
      return null;
    }

    return this.events.find(
      event =>
        event.id ===
        this.selectedOrganizerWaitingListEventId
    ) ?? null;
  }


  openWaitingList(eventId: string): void {

    const event = this.events.find(
      item => item.id === eventId
    );

    if (!event) {
      return;
    }

    this.selectedOrganizerWaitingListEventId = eventId;

    const overlay =
      this.getEl('organizer-waiting-list-overlay');

    if (overlay) {
      overlay.style.display = 'flex';
    }
  }


  closeWaitingList(): void {

    const overlay =
      this.getEl('organizer-waiting-list-overlay');

    if (overlay) {
      overlay.style.display = 'none';
    }

    this.selectedOrganizerWaitingListEventId = null;
  }
  formatWaitingListDate(date: string): string {

    return new Intl.DateTimeFormat(
      'uk-UA',
      {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }
    ).format(new Date(date));
  }
  getParticipantsCount(eventId: string): number {
    return this.findEventById(eventId)?.participants ?? 0;
  }


  get selectedParticipantsEvent(): EventData | null {
    if (!this.selectedParticipantsEventId) {
      return null;
    }

    return this.events.find(
      event => event.id === this.selectedParticipantsEventId
    ) ?? null;
  }


  get selectedEventRegistrations(): RegistrationData[] {
    return this.selectedParticipantsEvent?.registrations ?? [];
  }


  async openParticipants(eventId: string): Promise<void> {
    const event = this.events.find(
      item => item.id === eventId
    );

    if (!event) {
      return;
    }

    this.selectedParticipantsEventId = eventId;

    try {
      const response =
        await this.fetchJson<RegistrationsResponse>(
          `/events/${eventId}/participants`,
          {
            method: 'GET',
            headers: this.getAuthHeaders()
          }
        );

      event.registrations = response.registrations.map(
        registration => ({
          user: registration.name,
          name: registration.name,
          email: registration.email,
          phone: registration.phone ?? '',
          comment: registration.comment ?? '',
          registeredAt: registration.registeredAt
        })
      );

      event.participants = event.registrations.length;
      this.updateEventParticipantCount(
        eventId,
        event.participants
      );

    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : 'Не вдалося завантажити список учасників.'
      );
      this.selectedParticipantsEventId = null;
      return;
    }

    const overlay =
      this.getEl('participants-overlay');

    if (overlay) {
      overlay.style.display = 'flex';
    }
  }
  closeParticipants(): void {
    const overlay =
      this.getEl('participants-overlay');

    if (overlay) {
      overlay.style.display = 'none';
    }

    this.selectedParticipantsEventId = null;
  }


  removeParticipant(index: number): void {
    const event = this.selectedParticipantsEvent;

    if (!event) {
      return;
    }

    const participant = event.registrations[index];

    if (!participant) {
      return;
    }

    const confirmed = confirm(
      `Видалити учасника "${participant.name || participant.email}" з події?`
    );

    if (!confirmed) {
      return;
    }

    event.registrations.splice(index, 1);
    event.participants = event.registrations.length;

    this.events = [...this.events];
  }
  get selectedReviewsEvent(): EventData | null {
    if (!this.selectedReviewsEventId) {
      return null;
    }

    return this.events.find(
      event => event.id === this.selectedReviewsEventId
    ) ?? null;
  }


  async openReviewsModule(eventId: string): Promise<void> {
    const event = this.events.find(
      item => item.id === eventId
    );

    if (!event) {
      alert('Подію не знайдено.');
      return;
    }

    this.selectedReviewsEventId = eventId;
    this.eventReviews = [];
    this.reviewsLoading = true;

    const overlay = this.getEl('reviews-overlay');
    if (overlay) {
      overlay.style.display = 'flex';
    }

    try {
      const response = await this.fetchJson<ReviewsResponse>(
        `/events/${eventId}/reviews`,
        {
          method: 'GET',
          headers: this.getAuthHeaders()
        }
      );

      this.eventReviews = response.reviews ?? [];
    } catch (error) {
      this.eventReviews = [];
      alert(
        error instanceof Error
          ? error.message
          : 'Не вдалося завантажити відгуки.'
      );
    } finally {
      this.reviewsLoading = false;
    }
  }


  closeReviewsModule(): void {
    const overlay = this.getEl('reviews-overlay');

    if (overlay) {
      overlay.style.display = 'none';
    }

    this.selectedReviewsEventId = null;
    this.eventReviews = [];
    this.reviewsLoading = false;
  }


  formatReviewDate(date: string): string {
    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return '';
    }

    return new Intl.DateTimeFormat(
      'uk-UA',
      {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }
    ).format(parsed);
  }


  async loginSubmit(): Promise<void> {
    const topbar = this.getEl('topbar');
    const logo = this.getEl('logo');
    const emailInput =
      this.getInput('el18');
    const passwordInput =
      this.getInput('el20');
    const email =
      emailInput?.value.trim() || '';
    const password =
      passwordInput?.value || '';
    if (!this.email(email)) {
      alert('Email must be in the format example@gmail.com');
      emailInput?.focus();
      return;
    }
    if (!password) {
      alert('Enter password');
      passwordInput?.focus();
      return;
    }
    try {
      const auth =
        await this.loginUserOnServer(
          email,
          password
        );
      this.authToken = auth.token;
      localStorage.setItem(
        'eventhub-token',
        auth.token
      );
      await this.enterApp(
        auth.user.name,
        auth.user.email
      );
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : 'Login failed'
      );
      return;
    }
    if (topbar) {
      topbar.style.display = 'flex';
      topbar.style.visibility = 'visible';
      topbar.className = 'topbar events-topbar';
    }
    this.hide('authPage');
    this.hide('signupCard');
    this.hide('loginCard');
    this.hide('authHeader');
    if (logo) {
      logo.style.color = 'white';
    }
    this.switchAppPage('events-page');
  }
}
