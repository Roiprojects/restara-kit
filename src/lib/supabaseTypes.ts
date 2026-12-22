export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      addresses: {
        Row: {
          id: string
          user_id: string
          full_name: string
          phone: string
          address_line1: string
          address_line2: string | null
          city: string
          state: string
          pincode: string
          is_default: boolean
          address_type: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          full_name: string
          phone: string
          address_line1: string
          address_line2?: string | null
          city: string
          state: string
          pincode: string
          is_default?: boolean
          address_type?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          full_name?: string
          phone?: string
          address_line1?: string
          address_line2?: string | null
          city?: string
          state?: string
          pincode?: string
          is_default?: boolean
          address_type?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      banner_targets: {
        Row: {
          id: string
          banner_id: string
          user_id: string
          created_at: string
        }
        Insert: {
          id?: string
          banner_id: string
          user_id: string
          created_at?: string
        }
        Update: {
          id?: string
          banner_id?: string
          user_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "banner_targets_banner_id_fkey"
            columns: ["banner_id"]
            isOneToOne: false
            referencedRelation: "banners"
            referencedColumns: ["id"]
          },
        ]
      }
      banners: {
        Row: {
          id: string
          title: string
          description: string | null
          image_url: string
          link_url: string | null
          position: string
          display_order: number
          is_active: boolean
          start_date: string | null
          end_date: string | null
          target_audience: string | null
          created_at: string
          updated_at: string
          banner_type: string | null
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          image_url: string
          link_url?: string | null
          position?: string
          display_order?: number
          is_active?: boolean
          start_date?: string | null
          end_date?: string | null
          target_audience?: string | null
          created_at?: string
          updated_at?: string
          banner_type?: string | null
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          image_url?: string
          link_url?: string | null
          position?: string
          display_order?: number
          is_active?: boolean
          start_date?: string | null
          end_date?: string | null
          target_audience?: string | null
          created_at?: string
          updated_at?: string
          banner_type?: string | null
        }
        Relationships: []
      }
      cart: {
        Row: {
          id: string
          user_id: string
          product_id: string
          quantity: number
          size: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          product_id: string
          quantity?: number
          size?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          product_id?: string
          quantity?: number
          size?: string | null
          created_at?: string
          updated_at?: string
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
          id: string
          name: string
          slug: string
          description: string | null
          parent_id: string | null
          display_order: number
          is_active: boolean
          image_url: string | null
          meta_title: string | null
          meta_description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string | null
          parent_id?: string | null
          display_order?: number
          is_active?: boolean
          image_url?: string | null
          meta_title?: string | null
          meta_description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string | null
          parent_id?: string | null
          display_order?: number
          is_active?: boolean
          image_url?: string | null
          meta_title?: string | null
          meta_description?: string | null
          created_at?: string
          updated_at?: string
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
          product_id: string
          price_per_square_inch: number
          min_length_inches: number
          max_length_inches: number
          min_width_inches: number
          max_width_inches: number
          min_thickness_inches: number | null
          max_thickness_inches: number | null
          thickness_base_price: number
          thickness_multiplier: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          product_id: string
          price_per_square_inch?: number
          min_length_inches?: number
          max_length_inches?: number
          min_width_inches?: number
          max_width_inches?: number
          min_thickness_inches?: number | null
          max_thickness_inches?: number | null
          thickness_base_price?: number
          thickness_multiplier?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          price_per_square_inch?: number
          min_length_inches?: number
          max_length_inches?: number
          min_width_inches?: number
          max_width_inches?: number
          min_thickness_inches?: number | null
          max_thickness_inches?: number | null
          thickness_base_price?: number
          thickness_multiplier?: number
          created_at?: string
          updated_at?: string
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
          id: string
          user_id: string | null
          full_name: string
          email: string
          phone: string | null
          subject: string | null
          message: string | null
          status: string
          priority: string | null
          assigned_to: string | null
          product_id: string | null
          enquiry_type: string | null
          created_at: string
          updated_at: string
          resolved_at: string | null
          internal_notes: string | null
          last_viewed_by: string | null
          last_viewed_at: string | null
        }
        Insert: {
          id?: string
          user_id?: string | null
          full_name: string
          email: string
          phone?: string | null
          subject?: string | null
          message?: string | null
          status?: string
          priority?: string | null
          assigned_to?: string | null
          product_id?: string | null
          enquiry_type?: string | null
          created_at?: string
          updated_at?: string
          resolved_at?: string | null
          internal_notes?: string | null
          last_viewed_by?: string | null
          last_viewed_at?: string | null
        }
        Update: {
          id?: string
          user_id?: string | null
          full_name?: string
          email?: string
          phone?: string | null
          subject?: string | null
          message?: string | null
          status?: string
          priority?: string | null
          assigned_to?: string | null
          product_id?: string | null
          enquiry_type?: string | null
          created_at?: string
          updated_at?: string
          resolved_at?: string | null
          internal_notes?: string | null
          last_viewed_by?: string | null
          last_viewed_at?: string | null
        }
        Relationships: []
      }
      enquiry_attachments: {
        Row: {
          id: string
          enquiry_id: string
          response_id: string | null
          file_url: string
          file_name: string
          file_size: number
          file_type: string
          uploaded_by: string
          created_at: string
        }
        Insert: {
          id?: string
          enquiry_id: string
          response_id?: string | null
          file_url: string
          file_name: string
          file_size: number
          file_type: string
          uploaded_by: string
          created_at?: string
        }
        Update: {
          id?: string
          enquiry_id?: string
          response_id?: string | null
          file_url?: string
          file_name?: string
          file_size?: number
          file_type?: string
          uploaded_by?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "enquiry_attachments_enquiry_id_fkey"
            columns: ["enquiry_id"]
            isOneToOne: false
            referencedRelation: "enquiries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enquiry_attachments_response_id_fkey"
            columns: ["response_id"]
            isOneToOne: false
            referencedRelation: "enquiry_responses"
            referencedColumns: ["id"]
          },
        ]
      }
      enquiry_responses: {
        Row: {
          id: string
          enquiry_id: string
          user_id: string
          message: string
          is_internal_note: boolean
          created_at: string
        }
        Insert: {
          id?: string
          enquiry_id: string
          user_id: string
          message: string
          is_internal_note?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          enquiry_id?: string
          user_id?: string
          message?: string
          is_internal_note?: boolean
          created_at?: string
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
          id: string
          page_route: string
          title: string | null
          subtitle: string | null
          background_image: string | null
          gradient_overlay: string | null
          cta_text: string | null
          cta_link: string | null
          height: string | null
          breadcrumbs: Json | null
          is_active: boolean
          created_at: string
          updated_at: string
          image_url: string | null
        }
        Insert: {
          id?: string
          page_route: string
          title?: string | null
          subtitle?: string | null
          background_image?: string | null
          gradient_overlay?: string | null
          cta_text?: string | null
          cta_link?: string | null
          height?: string | null
          breadcrumbs?: Json | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
          image_url?: string | null
        }
        Update: {
          id?: string
          page_route?: string
          title?: string | null
          subtitle?: string | null
          background_image?: string | null
          gradient_overlay?: string | null
          cta_text?: string | null
          cta_link?: string | null
          height?: string | null
          breadcrumbs?: Json | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
          image_url?: string | null
        }
        Relationships: []
      }
      master_attribute_values: {
        Row: {
          id: string
          attribute_id: string
          value: string
          display_order: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          attribute_id: string
          value: string
          display_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          attribute_id?: string
          value?: string
          display_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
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
          id: string
          name: string
          slug: string
          type: string
          display_order: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          type?: string
          display_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          type?: string
          display_order?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          id: string
          user_id: string
          order_confirmed: boolean
          order_dispatched: boolean
          order_delivered: boolean
          order_cancelled: boolean
          promotional_email: boolean
          promotional_sms: boolean
          enquiry_response: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          order_confirmed?: boolean
          order_dispatched?: boolean
          order_delivered?: boolean
          order_cancelled?: boolean
          promotional_email?: boolean
          promotional_sms?: boolean
          enquiry_response?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          order_confirmed?: boolean
          order_dispatched?: boolean
          order_delivered?: boolean
          order_cancelled?: boolean
          promotional_email?: boolean
          promotional_sms?: boolean
          enquiry_response?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          id: string
          user_id: string | null
          type: string
          title: string
          message: string
          send_email: boolean | null
          send_sms: boolean | null
          is_read: boolean
          related_order_id: string | null
          related_enquiry_id: string | null
          created_at: string
          sent_at: string | null
          read_at: string | null
          target_type: string | null
        }
        Insert: {
          id?: string
          user_id?: string | null
          type?: string
          title: string
          message: string
          send_email?: boolean | null
          send_sms?: boolean | null
          is_read?: boolean
          related_order_id?: string | null
          related_enquiry_id?: string | null
          created_at?: string
          sent_at?: string | null
          read_at?: string | null
          target_type?: string | null
        }
        Update: {
          id?: string
          user_id?: string | null
          type?: string
          title?: string
          message?: string
          send_email?: boolean | null
          send_sms?: boolean | null
          is_read?: boolean
          related_order_id?: string | null
          related_enquiry_id?: string | null
          created_at?: string
          sent_at?: string | null
          read_at?: string | null
          target_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notifications_related_order_id_fkey"
            columns: ["related_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_related_enquiry_id_fkey"
            columns: ["related_enquiry_id"]
            isOneToOne: false
            referencedRelation: "enquiries"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          product_id: string | null
          product_name: string
          quantity: number
          size: string | null
          price_at_purchase: number
          created_at: string
        }
        Insert: {
          id?: string
          order_id: string
          product_id?: string | null
          product_name: string
          quantity?: number
          size?: string | null
          price_at_purchase?: number
          created_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          product_id?: string | null
          product_name?: string
          quantity?: number
          size?: string | null
          price_at_purchase?: number
          created_at?: string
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
          order_date: string
          last_counter: number
        }
        Insert: {
          order_date: string
          last_counter?: number
        }
        Update: {
          order_date?: string
          last_counter?: number
        }
        Relationships: []
      }
      orders: {
        Row: {
          id: string
          user_id: string | null
          order_number: string
          total_amount: number
          status: string
          payment_method: string
          shipping_address: Json
          billing_address: Json
          phone: string
          email: string
          tracking_number: string | null
          notes: string | null
          created_at: string
          updated_at: string
          courier_partner: string | null
          pickup_date: string | null
          expected_delivery_date: string | null
          actual_delivery_date: string | null
          shipping_label_url: string | null
          internal_notes: string | null
          gst_company_name: string | null
          gst_number: string | null
          subtotal: number | null
          gst_amount: number | null
          is_gst_invoice: boolean | null
          shipped_at: string | null
          delivered_at: string | null
          cancelled_at: string | null
          razorpay_payment_id: string | null
          razorpay_order_id: string | null
        }
        Insert: {
          id?: string
          user_id?: string | null
          order_number: string
          total_amount: number
          status?: string
          payment_method?: string
          shipping_address: Json
          billing_address: Json
          phone: string
          email: string
          tracking_number?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
          courier_partner?: string | null
          pickup_date?: string | null
          expected_delivery_date?: string | null
          actual_delivery_date?: string | null
          shipping_label_url?: string | null
          internal_notes?: string | null
          gst_company_name?: string | null
          gst_number?: string | null
          subtotal?: number | null
          gst_amount?: number | null
          is_gst_invoice?: boolean | null
          shipped_at?: string | null
          delivered_at?: string | null
          cancelled_at?: string | null
          razorpay_payment_id?: string | null
          razorpay_order_id?: string | null
        }
        Update: {
          id?: string
          user_id?: string | null
          order_number?: string
          total_amount?: number
          status?: string
          payment_method?: string
          shipping_address?: Json
          billing_address?: Json
          phone?: string
          email?: string
          tracking_number?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
          courier_partner?: string | null
          pickup_date?: string | null
          expected_delivery_date?: string | null
          actual_delivery_date?: string | null
          shipping_label_url?: string | null
          internal_notes?: string | null
          gst_company_name?: string | null
          gst_number?: string | null
          subtotal?: number | null
          gst_amount?: number | null
          is_gst_invoice?: boolean | null
          shipped_at?: string | null
          delivered_at?: string | null
          cancelled_at?: string | null
          razorpay_payment_id?: string | null
          razorpay_order_id?: string | null
        }
        Relationships: []
      }
      product_attributes: {
        Row: {
          id: string
          product_id: string
          attribute_id: string
          attribute_value_id: string
          price: number | null
          original_price: number | null
          in_stock: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          product_id: string
          attribute_id: string
          attribute_value_id: string
          price?: number | null
          original_price?: number | null
          in_stock?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          attribute_id?: string
          attribute_value_id?: string
          price?: number | null
          original_price?: number | null
          in_stock?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_attributes_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_attributes_attribute_id_fkey"
            columns: ["attribute_id"]
            isOneToOne: false
            referencedRelation: "master_attributes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_attributes_attribute_value_id_fkey"
            columns: ["attribute_value_id"]
            isOneToOne: false
            referencedRelation: "master_attribute_values"
            referencedColumns: ["id"]
          },
        ]
      }
      product_sizes: {
        Row: {
          id: string
          product_id: string
          size_name: string
          price: number
          original_price: number | null
          in_stock: boolean
          thickness_inches: number | null
          thickness_price_modifier: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          product_id: string
          size_name: string
          price?: number
          original_price?: number | null
          in_stock?: boolean
          thickness_inches?: number | null
          thickness_price_modifier?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          product_id?: string
          size_name?: string
          price?: number
          original_price?: number | null
          in_stock?: boolean
          thickness_inches?: number | null
          thickness_price_modifier?: number | null
          created_at?: string
          updated_at?: string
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
          id: string
          name: string
          slug: string
          category: string
          type: string | null
          price: number
          original_price: number | null
          description: string
          warranty: string | null
          sizes: string[] | null
          features: string[] | null
          benefits: string[] | null
          in_stock: boolean
          rating: number | null
          reviews_count: number | null
          images: string[] | null
          created_at: string
          updated_at: string
          category_id: string | null
          youtube_url: string | null
        }
        Insert: {
          id?: string
          name: string
          slug: string
          category: string
          type?: string | null
          price?: number
          original_price?: number | null
          description: string
          warranty?: string | null
          sizes?: string[] | null
          features?: string[] | null
          benefits?: string[] | null
          in_stock?: boolean
          rating?: number | null
          reviews_count?: number | null
          images?: string[] | null
          created_at?: string
          updated_at?: string
          category_id?: string | null
          youtube_url?: string | null
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          category?: string
          type?: string | null
          price?: number
          original_price?: number | null
          description?: string
          warranty?: string | null
          sizes?: string[] | null
          features?: string[] | null
          benefits?: string[] | null
          in_stock?: boolean
          rating?: number | null
          reviews_count?: number | null
          images?: string[] | null
          created_at?: string
          updated_at?: string
          category_id?: string | null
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
          id: string
          email: string | null
          full_name: string | null
          phone: string | null
          created_at: string
          updated_at: string
          avatar_url: string | null
          bio: string | null
        }
        Insert: {
          id: string
          email?: string | null
          full_name?: string | null
          phone?: string | null
          created_at?: string
          updated_at?: string
          avatar_url?: string | null
          bio?: string | null
        }
        Update: {
          id?: string
          email?: string | null
          full_name?: string | null
          phone?: string | null
          created_at?: string
          updated_at?: string
          avatar_url?: string | null
          bio?: string | null
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          id: string
          setting_key: string
          setting_value: Json | null
          category: string
          updated_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          setting_key: string
          setting_value?: Json | null
          category: string
          updated_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          setting_key?: string
          setting_value?: Json | null
          category?: string
          updated_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      testimonials: {
        Row: {
          id: string
          customer_name: string
          customer_location: string | null
          rating: number
          review_text: string
          product_id: string | null
          is_featured: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          customer_name: string
          customer_location?: string | null
          rating?: number
          review_text: string
          product_id?: string | null
          is_featured?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          customer_name?: string
          customer_location?: string | null
          rating?: number
          review_text?: string
          product_id?: string | null
          is_featured?: boolean
          created_at?: string
          updated_at?: string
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
          user_id: string
          role: Database["public"]["Enums"]["app_role"]
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          role: Database["public"]["Enums"]["app_role"]
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          role?: Database["public"]["Enums"]["app_role"]
          created_at?: string
        }
        Relationships: []
      }
      wishlists: {
        Row: {
          id: string
          user_id: string
          product_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          product_id: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          product_id?: string
          created_at?: string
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
          _user_id: string
          _full_name: string
          _email: string
          _phone: string
        }
        Returns: undefined
      }
      generate_order_number: { Args: Record<string, never>; Returns: string }
      has_role: {
        Args: {
          _user_id: string
          _role: Database["public"]["Enums"]["app_role"]
        }
        Returns: boolean
      }
      handle_new_user: {
        Args: Record<string, never>
        Returns: undefined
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

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof Database
}
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof Database
}
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof Database
}
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof Database
}
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
