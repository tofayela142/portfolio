
-- 1. Add username to profiles (unique, for public routing)
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS username text UNIQUE;

-- 2. Add status to projects (draft/published)
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'draft';
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS images text[] DEFAULT '{}'::text[];
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

-- 3. Add cover_image and user_id to posts
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS cover_image text;
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

-- 4. Add user_id to comments
ALTER TABLE public.comments ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

-- 5. Add user_id to contact_messages
ALTER TABLE public.contact_messages ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

-- 6. Create education table
CREATE TABLE IF NOT EXISTS public.education (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  institution text NOT NULL,
  degree text NOT NULL,
  field_of_study text,
  start_date date,
  end_date date,
  description text,
  sort_order int DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read education" ON public.education FOR SELECT USING (true);
CREATE POLICY "Users can insert own education" ON public.education FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own education" ON public.education FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own education" ON public.education FOR DELETE USING (auth.uid() = user_id);

CREATE TRIGGER update_education_updated_at BEFORE UPDATE ON public.education
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 7. Create experience table
CREATE TABLE IF NOT EXISTS public.experience (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  company text NOT NULL,
  position text NOT NULL,
  location text,
  start_date date,
  end_date date,
  is_current boolean DEFAULT false,
  description text,
  sort_order int DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.experience ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read experience" ON public.experience FOR SELECT USING (true);
CREATE POLICY "Users can insert own experience" ON public.experience FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own experience" ON public.experience FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own experience" ON public.experience FOR DELETE USING (auth.uid() = user_id);

CREATE TRIGGER update_experience_updated_at BEFORE UPDATE ON public.experience
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 8. Create skill_groups table
CREATE TABLE IF NOT EXISTS public.skill_groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  group_name text NOT NULL,
  skills text[] DEFAULT '{}'::text[],
  sort_order int DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.skill_groups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read skill_groups" ON public.skill_groups FOR SELECT USING (true);
CREATE POLICY "Users can insert own skill_groups" ON public.skill_groups FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own skill_groups" ON public.skill_groups FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own skill_groups" ON public.skill_groups FOR DELETE USING (auth.uid() = user_id);

CREATE TRIGGER update_skill_groups_updated_at BEFORE UPDATE ON public.skill_groups
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 9. Create languages table
CREATE TABLE IF NOT EXISTS public.languages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  language_name text NOT NULL,
  proficiency text DEFAULT 'intermediate',
  sort_order int DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.languages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read languages" ON public.languages FOR SELECT USING (true);
CREATE POLICY "Users can insert own languages" ON public.languages FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own languages" ON public.languages FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own languages" ON public.languages FOR DELETE USING (auth.uid() = user_id);

-- 10. Create achievements table
CREATE TABLE IF NOT EXISTS public.achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  date date,
  sort_order int DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read achievements" ON public.achievements FOR SELECT USING (true);
CREATE POLICY "Users can insert own achievements" ON public.achievements FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own achievements" ON public.achievements FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own achievements" ON public.achievements FOR DELETE USING (auth.uid() = user_id);

-- 11. Create theme_settings table
CREATE TABLE IF NOT EXISTS public.theme_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  primary_color text DEFAULT '#6366f1',
  mode text DEFAULT 'dark',
  gradient_enabled boolean DEFAULT false,
  button_style text DEFAULT 'rounded',
  font_preset text DEFAULT 'default',
  section_order text[] DEFAULT ARRAY['hero', 'about', 'projects', 'blog', 'contact']::text[],
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.theme_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read theme_settings" ON public.theme_settings FOR SELECT USING (true);
CREATE POLICY "Users can insert own theme" ON public.theme_settings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own theme" ON public.theme_settings FOR UPDATE USING (auth.uid() = user_id);

CREATE TRIGGER update_theme_settings_updated_at BEFORE UPDATE ON public.theme_settings
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 12. Update existing RLS policies for projects to support multi-user
-- Drop old select policy and create user-aware one
DROP POLICY IF EXISTS "Anyone can read projects" ON public.projects;
CREATE POLICY "Anyone can read published projects" ON public.projects FOR SELECT
USING (status = 'published' OR (auth.uid() IS NOT NULL AND auth.uid() = user_id));

DROP POLICY IF EXISTS "Admins can insert projects" ON public.projects;
CREATE POLICY "Users can insert own projects" ON public.projects FOR INSERT
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can update projects" ON public.projects;
CREATE POLICY "Users can update own projects" ON public.projects FOR UPDATE
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can delete projects" ON public.projects;
CREATE POLICY "Users can delete own projects" ON public.projects FOR DELETE
USING (auth.uid() = user_id);

-- 13. Update posts RLS for multi-user
DROP POLICY IF EXISTS "Anyone can read published posts" ON public.posts;
CREATE POLICY "Anyone can read published posts" ON public.posts FOR SELECT
USING (published = true OR (auth.uid() IS NOT NULL AND auth.uid() = user_id));

DROP POLICY IF EXISTS "Admins can insert posts" ON public.posts;
CREATE POLICY "Users can insert own posts" ON public.posts FOR INSERT
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can update posts" ON public.posts;
CREATE POLICY "Users can update own posts" ON public.posts FOR UPDATE
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can delete posts" ON public.posts;
CREATE POLICY "Users can delete own posts" ON public.posts FOR DELETE
USING (auth.uid() = user_id);

-- 14. Update contact_messages RLS for multi-user
DROP POLICY IF EXISTS "Admins can read messages" ON public.contact_messages;
CREATE POLICY "Users can read own messages" ON public.contact_messages FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can update messages" ON public.contact_messages;
CREATE POLICY "Users can update own messages" ON public.contact_messages FOR UPDATE
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can delete messages" ON public.contact_messages;
CREATE POLICY "Users can delete own messages" ON public.contact_messages FOR DELETE
USING (auth.uid() = user_id);

-- 15. Update comments RLS for multi-user (comments belong to a post, post belongs to user)
DROP POLICY IF EXISTS "Admins can update comments" ON public.comments;
CREATE POLICY "Post owners can update comments" ON public.comments FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM public.posts WHERE posts.id = comments.post_id AND posts.user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Admins can delete comments" ON public.comments;
CREATE POLICY "Post owners can delete comments" ON public.comments FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.posts WHERE posts.id = comments.post_id AND posts.user_id = auth.uid()
  )
);

-- 16. Update handle_new_user to generate default username
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  base_username text;
  final_username text;
  counter int := 0;
BEGIN
  -- Generate base username from email (before @)
  base_username := lower(split_part(NEW.email, '@', 1));
  base_username := regexp_replace(base_username, '[^a-z0-9]', '', 'g');
  
  IF length(base_username) < 3 THEN
    base_username := 'user' || substr(NEW.id::text, 1, 8);
  END IF;
  
  final_username := base_username;
  
  -- Ensure uniqueness
  WHILE EXISTS (SELECT 1 FROM public.profiles WHERE username = final_username) LOOP
    counter := counter + 1;
    final_username := base_username || counter::text;
  END LOOP;
  
  INSERT INTO public.profiles (user_id, full_name, username)
  VALUES (NEW.id, NEW.raw_user_meta_data ->> 'full_name', final_username);
  
  -- Create default theme settings
  INSERT INTO public.theme_settings (user_id) VALUES (NEW.id);
  
  RETURN NEW;
END;
$$;

-- 17. Create project images storage bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('project-images', 'project-images', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Anyone can view project images" ON storage.objects FOR SELECT
USING (bucket_id = 'project-images');

CREATE POLICY "Authenticated users can upload project images" ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'project-images' AND auth.uid() IS NOT NULL);

CREATE POLICY "Users can update own project images" ON storage.objects FOR UPDATE
USING (bucket_id = 'project-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete own project images" ON storage.objects FOR DELETE
USING (bucket_id = 'project-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- 18. Create blog cover images bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('blog-covers', 'blog-covers', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Anyone can view blog covers" ON storage.objects FOR SELECT
USING (bucket_id = 'blog-covers');

CREATE POLICY "Authenticated users can upload blog covers" ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'blog-covers' AND auth.uid() IS NOT NULL);

CREATE POLICY "Users can update own blog covers" ON storage.objects FOR UPDATE
USING (bucket_id = 'blog-covers' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete own blog covers" ON storage.objects FOR DELETE
USING (bucket_id = 'blog-covers' AND auth.uid()::text = (storage.foldername(name))[1]);
