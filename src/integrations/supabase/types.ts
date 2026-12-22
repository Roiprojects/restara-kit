export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      addresses: {
        Row: {
          address_line1: string
          address_line2: string | null
          address_type: string | null
          city: string
          created_at: string
          full_name: string
          id: string
          is_default: boolean
          phone: string
          pincode: string
          state: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address_line1: string
          address_line2?: string | null
          address_type?: string | null
          city: string
          created_at?: string
          full_name: string
          id?: string
          is_default?: boolean
          phone: string
          pincode: string
          state: string
          user_id: string
        }
        Update: {
          address_line1?: string
          address_line2?: string | null
          address_type?: string | null
          city?: string
          created_at?: string
          full_name?: string
          id?: string
          is_default?: boolean
          phone?: string
          pincode?: string
          state?: string
          user_id?: string
        }
        Relationships: []
      }
      banners: {
        Row: {
          created_at: string
          description: string | null
          display_order: number
          end_date: string | null
          id: string
          image_url: string
          is_active: boolean
          link_url: string | null
          position: string
          start_date: string | null
          target_audience: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          display_order?: number
          end_date?: string | null
          id?: string
          image_url: string
          is_active?: boolean
          link_url?: string | null
          position?: string
          start_date?: string | null
          target_audience?: string | null
          title: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_order?: number
          end_date?: string | null
          id?: string
          image_url?: string
          is_active?: boolean
          link_url?: string | null
          position?: string
          start_date?: string | null
          target_audience?: string | null
          title?: string
        }
        Relationships: []
      }
      cart: {
        Row: {
          created_at: string
          id: string
          original_unit_price: number | null
          product_id: string
          quantity: number
          size: string | null
          unit_price: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          original_unit_price?: number | null
          product_id: string
          quantity?: number
          size?: string | null
          unit_price?: number | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          original_unit_price?: number | null
          product_id?: string
          quantity?: number
          size?: string | null
          unit_price?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cart_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          created_at: string
          description: string | null
          display_order: number
          id: string
          image_url: string | null
          is_active: boolean
          name: string
          parent_id: string | null
          slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          image_url?: string | null
          is_active?: boolean
          name: string
          parent_id?: string | null
          slug: string
        }
        Update: {
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          image_url?: string | null
          is_active?: boolean
          name?: string
          parent_id?: string | null
          slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      custom_size_pricing: {
        Row: {
          id: string
          max_length_inches: number
          max_thickness_inches: number | null
          max_width_inches: number
          min_length_inches: number
          min_thickness_inches: number | null
          min_width_inches: number
          price_per_square_inch: number
          product_id: string
          thickness_base_price: number
          thickness_multiplier: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          max_length_inches?: number
          max_thickness_inches?: number | null
          max_width_inches?: number
          min_length_inches?: number
          min_thickness_inches?: number | null
          min_width_inches?: number
          price_per_square_inch?: number
          product_id: string
          thickness_base_price?: number
          thickness_multiplier?: number
        }
        Update: {
          id?: string
          max_length_inches?: number
          max_thickness_inches?: number | null
          max_width_inches?: number
          min_length_inches?: number
          min_thickness_inches?: number | null
          min_width_inches?: number
          price_per_square_inch?: number
          product_id?: string
          thickness_base_price?: number
          thickness_multiplier?: number
        }
        Relationships: [
          {
            foreignKeyName: "custom_size_pricing_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: true
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      enquiries: {
        Row: {
          created_at: string
          email: string
          enquiry_type: string | null
          full_name: string
          id: string
          last_viewed_at: string | null
          last_viewed_by: string | null
          message: string | null
          phone: string | null
          priority: string | null
          product_id: string | null
          status: string
          subject: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          enquiry_type?: string | null
          full_name: string
          id?: string
          last_viewed_at?: string | null
          last_viewed_by?: string | null
          message?: string | null
          phone?: string | null
          priority?: string | null
          product_id?: string | null
          status?: string
          subject?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          enquiry_type?: string | null
          full_name?: string
          id?: string
          last_viewed_at?: string | null
          last_viewed_by?: string | null
          message?: string | null
          phone?: string | null
          priority?: string | null
          product_id?: string | null
          status?: string
          subject?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      enquiry_attachments: {
        Row: {
          created_at: string
          enquiry_id: string
          file_name: string
          file_type: string | null
          file_url: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enquiry_id: string
          file_name: string
          file_type?: string | null
          file_url: string
          id?: string
        }
        Update: {
          created_at?: string
          enquiry_id?: string
          file_name?: string
          file_type?: string | null
          file_url?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "enquiry_attachments_enquiry_id_fkey"
            columns: ["enquiry_id"]
            isOneToOne: false
            referencedRelation: "enquiries"
            referencedColumns: ["id"]
          },
        ]
      }
      enquiry_responses: {
        Row: {
          created_at: string
          enquiry_id: string
          id: string
          is_internal_note: boolean
          message: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enquiry_id: string
          id?: string
          is_internal_note?: boolean
          message: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          enquiry_id?: string
          id?: string
          is_internal_note?: boolean
          message?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "enquiry_responses_enquiry_id_fkey"
            columns: ["enquiry_id"]
            isOneToOne: false
            referencedRelation: "enquiries"
            referencedColumns: ["id"]
          },
        ]
      }
      inner_page_banners: {
        Row: {
          background_image: string | null
          breadcrumbs: Json | null
          created_at: string
          cta_link: string | null
          cta_text: string | null
          gradient_overlay: string | null
          height: string | null
          id: string
          image_url: string | null
          is_active: boolean
          page_route: string
          subtitle: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          background_image?: string | null
          breadcrumbs?: Json | null
          created_at?: string
          cta_link?: string | null
          cta_text?: string | null
          gradient_overlay?: string | null
          height?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          page_route: string
          subtitle?: string | null
          title?: string | null
        }
        Update: {
          background_image?: string | null
          breadcrumbs?: Json | null
          created_at?: string
          cta_link?: string | null
          cta_text?: string | null
          gradient_overlay?: string | null
          height?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          page_route?: string
          subtitle?: string | null
          title?: string | null
        }
        Relationships: []
      }
      master_attribute_values: {
        Row: {
          attribute_id: string
          created_at: string
          display_order: number
          id: string
          is_active: boolean
          value: string
        }
        ComputedFields: never
        Insert: {
          attribute_id: string
          created_at?: string
          display_order?: number
          id?: string
          is_active?: boolean
          value: string
        }
        Update: {
          attribute_id?: string
          created_at?: string
          display_order?: number
          id?: string
          is_active?: boolean
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "master_attribute_values_attribute_id_fkey"
            columns: ["attribute_id"]
            isOneToOne: false
            referencedRelation: "master_attributes"
            referencedColumns: ["id"]
          },
        ]
      }
      master_attributes: {
        Row: {
          created_at: string
          display_order: number
          id: string
          is_active: boolean
          name: string
          slug: string
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_order?: number
          id?: string
          is_active?: boolean
          name: string
          slug: string
          type?: string
        }
        Update: {
          created_at?: string
          display_order?: number
          id?: string
          is_active?: boolean
          name?: string
          slug?: string
          type?: string
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          created_at: string
          enquiry_response: boolean
          id: string
          order_cancelled: boolean
          order_confirmed: boolean
          order_delivered: boolean
          order_dispatched: boolean
          promotional_email: boolean
          promotional_sms: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enquiry_response?: boolean
          id?: string
          order_cancelled?: boolean
          order_confirmed?: boolean
          order_delivered?: boolean
          order_dispatched?: boolean
          promotional_email?: boolean
          promotional_sms?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          enquiry_response?: boolean
          id?: string
          order_cancelled?: boolean
          order_confirmed?: boolean
          order_delivered?: boolean
          order_dispatched?: boolean
          promotional_email?: boolean
          promotional_sms?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          message: string
          read_at: string | null
          related_order_id: string | null
          send_email: boolean | null
          send_sms: boolean | null
          sent_at: string | null
          target_type: string | null
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          read_at?: string | null
          related_order_id?: string | null
          send_email?: boolean | null
          send_sms?: boolean | null
          sent_at?: string | null
          target_type?: string | null
          title: string
          type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          read_at?: string | null
          related_order_id?: string | null
          send_email?: boolean | null
          send_sms?: boolean | null
          sent_at?: string | null
          target_type?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      order_items: {
        Row: {
          created_at: string
          id: string
          order_id: string
          price_at_purchase: number
          product_id: string | null
          product_name: string
          quantity: number
          size: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          order_id: string
          price_at_purchase?: number
          product_id?: string | null
          product_name: string
          quantity?: number
          size?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string
          price_at_purchase?: number
          product_id?: string | null
          product_name?: string
          quantity?: number
          size?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      order_number_counters: {
        Row: {
          last_counter: number
          order_date: string
        }
        ComputedFields: never
        Insert: {
          last_counter?: number
          order_date: string
        }
        Update: {
          last_counter?: number
          order_date?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          billing_address: Json | null
          cancelled_at: string | null
          courier_name: string | null
          created_at: string
          delivered_at: string | null
          email: string | null
          gst_amount: number | null
          gst_company_name: string | null
          gst_number: string | null
          id: string
          is_gst_invoice: boolean | null
          order_number: string
          payment_method: string | null
          phone: string | null
          razorpay_order_id: string | null
          razorpay_payment_id: string | null
          shipped_at: string | null
          shipping_address: Json | null
          status: string
          subtotal: number
          total_amount: number
          tracking_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          billing_address?: Json | null
          cancelled_at?: string | null
          courier_name?: string | null
          created_at?: string
          delivered_at?: string | null
          email?: string | null
          gst_amount?: number | null
          gst_company_name?: string | null
          gst_number?: string | null
          id?: string
          is_gst_invoice?: boolean | null
          order_number: string
          payment_method?: string | null
          phone?: string | null
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          shipped_at?: string | null
          shipping_address?: Json | null
          status?: string
          subtotal?: number
          total_amount?: number
          tracking_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          billing_address?: Json | null
          cancelled_at?: string | null
          courier_name?: string | null
          created_at?: string
          delivered_at?: string | null
          email?: string | null
          gst_amount?: number | null
          gst_company_name?: string | null
          gst_number?: string | null
          id?: string
          is_gst_invoice?: boolean | null
          order_number?: string
          payment_method?: string | null
          phone?: string | null
          razorpay_order_id?: string | null
          razorpay_payment_id?: string | null
          shipped_at?: string | null
          shipping_address?: Json | null
          status?: string
          subtotal?: number
          total_amount?: number
          tracking_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      otp_codes: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          otp_code: string
          phone: string
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          otp_code: string
          phone: string
          verified?: boolean
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          otp_code?: string
          phone?: string
          verified?: boolean
        }
        Relationships: []
      }
      product_sizes: {
        Row: {
          id: string
          in_stock: boolean
          length_ft: number | null
          length_inches: number | null
          original_price: number | null
          price: number
          product_id: string
          size_category: string | null
          size_name: string
          thickness_inches: number | null
          thickness_price_modifier: number | null
          width_ft: number | null
          width_inches: number | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          in_stock?: boolean
          length_ft?: number | null
          length_inches?: number | null
          original_price?: number | null
          price?: number
          product_id: string
          size_category?: string | null
          size_name: string
          thickness_inches?: number | null
          thickness_price_modifier?: number | null
          width_ft?: number | null
          width_inches?: number | null
        }
        Update: {
          id?: string
          in_stock?: boolean
          length_ft?: number | null
          length_inches?: number | null
          original_price?: number | null
          price?: number
          product_id?: string
          size_category?: string | null
          size_name?: string
          thickness_inches?: number | null
          thickness_price_modifier?: number | null
          width_ft?: number | null
          width_inches?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "product_sizes_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          benefits: string[] | null
          category: string | null
          category_id: string | null
          created_at: string
          description: string | null
          features: string[] | null
          id: string
          images: string[] | null
          in_stock: boolean
          meta_description: string | null
          meta_title: string | null
          name: string
          original_price: number | null
          price: number
          rating: number | null
          reviews_count: number | null
          sizes: string[] | null
          slug: string
          type: string | null
          updated_at: string
          warranty: string | null
          youtube_url: string | null
        }
        ComputedFields: never
        Insert: {
          benefits?: string[] | null
          category?: string | null
          category_id?: string | null
          created_at?: string
          description?: string | null
          features?: string[] | null
          id?: string
          images?: string[] | null
          in_stock?: boolean
          meta_description?: string | null
          meta_title?: string | null
          name: string
          original_price?: number | null
          price?: number
          rating?: number | null
          reviews_count?: number | null
          sizes?: string[] | null
          slug: string
          type?: string | null
          updated_at?: string
          warranty?: string | null
          youtube_url?: string | null
        }
        Update: {
          benefits?: string[] | null
          category?: string | null
          category_id?: string | null
          created_at?: string
          description?: string | null
          features?: string[] | null
          id?: string
          images?: string[] | null
          in_stock?: boolean
          meta_description?: string | null
          meta_title?: string | null
          name?: string
          original_price?: number | null
          price?: number
          rating?: number | null
          reviews_count?: number | null
          sizes?: string[] | null
          slug?: string
          type?: string | null
          updated_at?: string
          warranty?: string | null
          youtube_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          created_at: string
          id: string
          setting_key: string
          setting_value: Json | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          setting_key: string
          setting_value?: Json | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          setting_key?: string
          setting_value?: Json | null
          updated_at?: string
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          avatar_url: string | null
          created_at: string
          customer_location: string | null
          customer_name: string
          id: string
          is_featured: boolean
          is_verified: boolean
          location: string | null
          product_id: string | null
          product_name: string | null
          rating: number
          review: string
          review_text: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          customer_location?: string | null
          customer_name: string
          id?: string
          is_featured?: boolean
          is_verified?: boolean
          location?: string | null
          product_id?: string | null
          product_name?: string | null
          rating?: number
          review: string
          review_text?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          customer_location?: string | null
          customer_name?: string
          id?: string
          is_featured?: boolean
          is_verified?: boolean
          location?: string | null
          product_id?: string | null
          product_name?: string | null
          rating?: number
          review?: string
          review_text?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "testimonials_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      wishlists: {
        Row: {
          created_at: string
          id: string
          product_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wishlists_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_profile: {
        Args: {
          _email: string
          _full_name: string
          _phone: string
          _user_id: string
        }
        Returns: undefined
      }
      generate_order_number: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
