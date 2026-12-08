// Ročno napisani tipi, ki ustrezajo supabase/migrations/0001_init.sql.
// Če imaš nameščen Supabase CLI, jih lahko kasneje nadomestiš z generiranimi:
//   supabase gen types typescript --project-id <id> > src/lib/types/database.types.ts

export type CostItem = {
  amount: number;
  note: string | null;
  /** Dan "YYYY-MM-DD", na katerega se strošek nanaša (malica). */
  date?: string | null;
};

/** Ure po dnevih projekta: "YYYY-MM-DD" -> število ur. */
export type DayHours = Record<string, number>;
/** Prevoženi km po dnevih projekta: { "YYYY-MM-DD": km }. */
export type DayKm = Record<string, number>;
/** Čas dela po dnevih projekta: { "YYYY-MM-DD": { start: "08:00", end: "16:00" } }. */
export type DayTime = { start: string | null; end: string | null };
export type DayTimes = Record<string, DayTime>;
/** Opomba po dnevih projekta: { "YYYY-MM-DD": "besedilo" }. */
export type DayNotes = Record<string, string>;
/** Kraj dela po dnevih: { "YYYY-MM-DD": "kraj" }. */
export type DayPlaces = Record<string, string>;

export type Database = {
  public: {
    Tables: {
      clients: {
        Relationships: [];
        Row: {
          id: string;
          user_id: string;
          company_name: string;
          contact_person: string | null;
          phone: string | null;
          email: string | null;
          address: string | null;
          color: string;
          /** Uporabniki, ki stranko (in njene projekte) vidijo - samo ogled. */
          shared_with: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          company_name: string;
          contact_person?: string | null;
          phone?: string | null;
          email?: string | null;
          address?: string | null;
          color: string;
          shared_with?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          company_name?: string;
          contact_person?: string | null;
          phone?: string | null;
          email?: string | null;
          address?: string | null;
          color?: string;
          shared_with?: string[];
          created_at?: string;
          updated_at?: string;
        };
      };
      work_entries: {
        Relationships: [
          {
            foreignKeyName: "work_entries_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          }
        ];
        Row: {
          id: string;
          user_id: string;
          client_id: string;
          work_date: string;
          start_time: string | null;
          end_time: string | null;
          note: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          client_id: string;
          work_date: string;
          start_time?: string | null;
          end_time?: string | null;
          note?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          client_id?: string;
          work_date?: string;
          start_time?: string | null;
          end_time?: string | null;
          note?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      projects: {
        Relationships: [
          {
            foreignKeyName: "projects_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          }
        ];
        Row: {
          id: string;
          user_id: string;
          client_id: string;
          name: string;
          work_dates: string[];
          cost_items: CostItem[];
          extra_items: CostItem[];
          day_hours: DayHours;
          hourly_rate: number | null;
          day_km: DayKm;
          day_times: DayTimes;
          day_notes: DayNotes;
          day_places: DayPlaces;
          fuel_consumption: number | null;
          fuel_price: number | null;
          /** Dnevi z deljenim stroškom goriva (½). */
          fuel_shared_dates: string[];
          revenue: number;
          /** "YYYY-MM"; null = mesec zadnjega delovnega dne. */
          billing_month: string | null;
          note: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          client_id: string;
          name: string;
          work_dates: string[];
          cost_items?: CostItem[];
          extra_items?: CostItem[];
          day_hours?: DayHours;
          hourly_rate?: number | null;
          day_km?: DayKm;
          day_times?: DayTimes;
          day_notes?: DayNotes;
          day_places?: DayPlaces;
          fuel_consumption?: number | null;
          fuel_price?: number | null;
          fuel_shared_dates?: string[];
          revenue?: number;
          billing_month?: string | null;
          note?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          client_id?: string;
          name?: string;
          work_dates?: string[];
          cost_items?: CostItem[];
          extra_items?: CostItem[];
          day_hours?: DayHours;
          hourly_rate?: number | null;
          day_km?: DayKm;
          day_times?: DayTimes;
          day_notes?: DayNotes;
          day_places?: DayPlaces;
          fuel_consumption?: number | null;
          fuel_price?: number | null;
          fuel_shared_dates?: string[];
          revenue?: number;
          billing_month?: string | null;
          note?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      events: {
        Relationships: [];
        Row: {
          id: string;
          user_id: string;
          event_date: string;
          title: string;
          start_time: string | null;
          end_time: string | null;
          note: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          event_date: string;
          title: string;
          start_time?: string | null;
          end_time?: string | null;
          note?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          event_date?: string;
          title?: string;
          start_time?: string | null;
          end_time?: string | null;
          note?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      leaves: {
        Relationships: [];
        Row: {
          id: string;
          user_id: string;
          title: string;
          start_date: string;
          end_date: string;
          color: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          title: string;
          start_date: string;
          end_date: string;
          color?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          start_date?: string;
          end_date?: string;
          color?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      monthly_taxes: {
        Relationships: [];
        Row: {
          id: string;
          user_id: string;
          year: number;
          month: number;
          amount: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          year: number;
          month: number;
          amount?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          year?: number;
          month?: number;
          amount?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type Client = Database["public"]["Tables"]["clients"]["Row"];
export type ClientInsert = Database["public"]["Tables"]["clients"]["Insert"];
export type ClientUpdate = Database["public"]["Tables"]["clients"]["Update"];

export type WorkEntry = Database["public"]["Tables"]["work_entries"]["Row"];
export type WorkEntryInsert =
  Database["public"]["Tables"]["work_entries"]["Insert"];
export type WorkEntryUpdate =
  Database["public"]["Tables"]["work_entries"]["Update"];

export type WorkEntryWithClient = WorkEntry & {
  clients: Pick<Client, "id" | "company_name" | "color"> | null;
};

export type Project = Database["public"]["Tables"]["projects"]["Row"];
export type ProjectInsert =
  Database["public"]["Tables"]["projects"]["Insert"];
export type ProjectUpdate =
  Database["public"]["Tables"]["projects"]["Update"];

export type ProjectWithClient = Project & {
  clients: Pick<Client, "id" | "company_name" | "color" | "address"> | null;
};

// "CalendarEvent" namesto "Event", da se ne prekriva z DOM globalom Event.
export type CalendarEvent = Database["public"]["Tables"]["events"]["Row"];
export type CalendarEventInsert =
  Database["public"]["Tables"]["events"]["Insert"];
export type CalendarEventUpdate =
  Database["public"]["Tables"]["events"]["Update"];

export type Leave = Database["public"]["Tables"]["leaves"]["Row"];
export type LeaveInsert = Database["public"]["Tables"]["leaves"]["Insert"];
export type LeaveUpdate = Database["public"]["Tables"]["leaves"]["Update"];

export type MonthlyTax = Database["public"]["Tables"]["monthly_taxes"]["Row"];
export type MonthlyTaxInsert =
  Database["public"]["Tables"]["monthly_taxes"]["Insert"];
export type MonthlyTaxUpdate =
  Database["public"]["Tables"]["monthly_taxes"]["Update"];
