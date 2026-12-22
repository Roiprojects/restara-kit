-- Phase 1.1: Add new user roles to app_role enum

ALTER TYPE app_role ADD VALUE IF NOT EXISTS 'inventory_manager';
ALTER TYPE app_role ADD VALUE IF NOT EXISTS 'order_manager';
ALTER TYPE app_role ADD VALUE IF NOT EXISTS 'support_agent';
ALTER TYPE app_role ADD VALUE IF NOT EXISTS 'marketing_manager';