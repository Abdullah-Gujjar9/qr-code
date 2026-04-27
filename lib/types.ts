export type Sticker = {
  id: string;
  token: string;
  serial_sequence: number;
  serial_number: string;
  is_activated: boolean;
  vehicle_id: string | null;
  activated_at: string | null;
  created_at: string;
};

export type Vehicle = {
  id: string;
  owner_name: string;
  owner_phone: string;
  plate_number: string;
  car_make: string | null;
  car_model: string | null;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  created_at: string;
};

export type Report = {
  id: string;
  vehicle_id: string;
  sticker_id: string;
  report_type: "wrong_parking" | "accident";
  note: string | null;
  reporter_phone: string | null;
  created_at: string;
};

export type ScanLog = {
  id: string;
  sticker_id: string;
  vehicle_id: string | null;
  scan_type: "activation" | "public_scan" | "report_submit";
  ip_address: string | null;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      stickers: {
        Row: Sticker;
        Insert: {
          id?: string;
          token: string;
          serial_sequence?: number;
          serial_number?: string;
          is_activated?: boolean;
          vehicle_id?: string | null;
          activated_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Omit<Sticker, "id" | "created_at">>;
        Relationships: [
          {
            foreignKeyName: "stickers_vehicle_id_fkey";
            columns: ["vehicle_id"];
            isOneToOne: false;
            referencedRelation: "vehicles";
            referencedColumns: ["id"];
          },
        ];
      };
      vehicles: {
        Row: Vehicle;
        Insert: {
          id?: string;
          owner_name: string;
          owner_phone: string;
          plate_number: string;
          car_make?: string | null;
          car_model?: string | null;
          emergency_contact_name: string;
          emergency_contact_phone: string;
          created_at?: string;
        };
        Update: Partial<Omit<Vehicle, "id" | "created_at">>;
        Relationships: [];
      };
      reports: {
        Row: Report;
        Insert: {
          id?: string;
          vehicle_id?: string;
          sticker_id: string;
          report_type: "wrong_parking" | "accident";
          note?: string | null;
          reporter_phone?: string | null;
          created_at?: string;
        };
        Update: Partial<Omit<Report, "id" | "created_at">>;
        Relationships: [
          {
            foreignKeyName: "reports_vehicle_id_fkey";
            columns: ["vehicle_id"];
            isOneToOne: false;
            referencedRelation: "vehicles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_sticker_id_fkey";
            columns: ["sticker_id"];
            isOneToOne: false;
            referencedRelation: "stickers";
            referencedColumns: ["id"];
          },
        ];
      };
      scan_logs: {
        Row: ScanLog;
        Insert: {
          id?: string;
          sticker_id: string;
          vehicle_id?: string | null;
          scan_type: "activation" | "public_scan" | "report_submit";
          ip_address?: string | null;
          created_at?: string;
        };
        Update: Partial<Omit<ScanLog, "id" | "created_at">>;
        Relationships: [
          {
            foreignKeyName: "scan_logs_sticker_id_fkey";
            columns: ["sticker_id"];
            isOneToOne: false;
            referencedRelation: "stickers";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "scan_logs_vehicle_id_fkey";
            columns: ["vehicle_id"];
            isOneToOne: false;
            referencedRelation: "vehicles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      activate_sticker: {
        Args: {
          p_token: string;
          p_owner_name: string;
          p_owner_phone: string;
          p_plate_number: string;
          p_car_make?: string | null;
          p_car_model?: string | null;
          p_emergency_contact_name?: string | null;
          p_emergency_contact_phone?: string | null;
          p_ip_address?: string | null;
        };
        Returns: {
          status: "invalid" | "already_activated" | "activated";
          token?: string;
          sticker_id?: string;
          vehicle_id?: string;
          activated_at?: string;
        };
      };
      generate_sticker_batch: {
        Args: {
          p_tokens: string[];
        };
        Returns: Array<{
          id: string;
          token: string;
          serial_sequence: number;
          serial_number: string;
          is_activated: boolean;
          created_at: string;
        }>;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type StickerWithVehicle = Sticker & {
  vehicle: Vehicle | null;
};

export type AdminStickerRow = Sticker & {
  vehicle: Pick<Vehicle, "plate_number" | "owner_name"> | null;
};

export type AdminReportRow = Report & {
  vehicle: Pick<Vehicle, "plate_number" | "owner_name"> | null;
  sticker: Pick<Sticker, "token" | "serial_number"> | null;
};

export type StickerExportRow = Pick<
  Sticker,
  "serial_number" | "token" | "is_activated"
>;

export type AdminScanLogRow = ScanLog & {
  vehicle: Pick<Vehicle, "plate_number" | "owner_name"> | null;
  sticker: Pick<Sticker, "token" | "serial_number"> | null;
};
