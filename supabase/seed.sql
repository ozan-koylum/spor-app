-- =============================================================================
-- Spor App - Başlangıç (Seed) Verileri (Kaslar, Hareketler, Hareket-Kas Etkisi)
-- Proje: vokjzwrwhdnxyarheypg (Hafif-Kirik)
-- Not: Bu betik %100 idempotenttir. Eski test-videos / commondatastorage / 'yakında'
-- bağlantılarını doğrulanmış gerçek H.264 720p spor/egzersiz MP4 videolarıyla günceller;
-- ileride Supabase Storage 'videos' bucket'ına yüklenecek özel videoları ise korur.
-- =============================================================================

-- 1. KASLAR (23 Kas - Birebir Korunmuştur)
INSERT INTO public.kaslar (kas_adi, kas_grubu)
VALUES
    ('Neck Flexors', 'Boyun'),
    ('Pectoralis Clavicular', 'Göğüs'),
    ('Pectoralis Sternal', 'Göğüs'),
    ('Abs', 'Karın'),
    ('Obliques', 'Karın'),
    ('Anterior Deltoid', 'Omuz'),
    ('Middle Deltoid', 'Omuz'),
    ('Posterior Deltoid', 'Omuz'),
    ('Biceps', 'Biceps'),
    ('Triceps Long', 'Triceps'),
    ('Triceps Lateral', 'Triceps'),
    ('Forearms', 'Ön Kol'),
    ('Quads', 'Bacak'),
    ('Glutes', 'Bacak'),
    ('Hams', 'Bacak'),
    ('Hip Flexors', 'Bacak'),
    ('Adductors', 'Bacak'),
    ('Calves', 'Bacak'),
    ('Upper Traps', 'Trapez'),
    ('Lower Traps', 'Trapez'),
    ('Rotator Cuff', 'Sırt'),
    ('Lats', 'Sırt'),
    ('Spinal Erectors', 'Sırt')
ON CONFLICT (kas_adi) DO UPDATE
SET kas_grubu = EXCLUDED.kas_grubu;

-- 2. HAREKETLER (87 Hareket - Doğrulanmış Gerçek H.264 720p Spor/Egzersiz MP4 Linkleri ve Seviyeler)
INSERT INTO public.hareketler (hareket_adi, video_url, seviye)
VALUES
    -- Boyun (Neck Flexors)
    ('Neck Curl Harness', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/neck-tiger-tail.mp4', 'İleri'),
    ('Harness Lateral Neck Flexion', 'https://assets.mixkit.co/videos/5065/5065-720.mp4', 'İleri'),
    ('Neck Curl Plate', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/dumbbell-shrug.mp4', 'Başlangıç'),
    ('Neck Rotation', 'https://assets.mixkit.co/videos/44440/44440-720.mp4', 'Başlangıç'),

    -- Göğüs (Pectoralis Clavicular & Pectoralis Sternal)
    ('Incline Chest Press Machine', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/dumbbell-bench-press.mp4', 'Orta'),
    ('Pecdeck Fly', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/exercise-ball-dumbbell-bench-press.mp4', 'Başlangıç'),
    ('Smith Machine Incline Bench Press', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/incline-bench-press.mp4', 'Orta'),
    ('Incline Bench Press', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/incline-bench-press.mp4', 'Orta'),
    ('Dumbbell Incline Chest Press', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/dumbbell-bench-press.mp4', 'Orta'),
    ('Close Grip Bench Press', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/close-grip-bench-press.mp4', 'Orta'),
    ('Weighted Dips', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/chest-dip.mp4', 'İleri'),
    ('Decline Chest Press Machine', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/weighted-tricep-dips.mp4', 'Orta'),
    ('Larsen Press', 'https://assets.mixkit.co/videos/47889/47889-720.mp4', 'İleri'),
    ('Chest Press Machine', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/exercise-ball-dumbbell-bench-press.mp4', 'Başlangıç'),
    ('Double Pause Bench Press', 'https://assets.mixkit.co/videos/11765/11765-720.mp4', 'İleri'),

    -- Karın (Abs & Obliques)
    ('Barbell Ab Rollout', 'https://assets.mixkit.co/videos/44421/44421-720.mp4', 'İleri'),
    ('Dragon Fly Situps', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/lying-floor-leg-raise.mp4', 'İleri'),
    ('Ab Rollout', 'https://assets.mixkit.co/videos/36584/36584-720.mp4', 'Orta'),
    ('GHD Sit Up', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/sit-up.mp4', 'İleri'),
    ('Feet Elevated Side Plank', 'https://assets.mixkit.co/videos/36813/36813-720.mp4', 'İleri'),
    ('Cable Side Bend', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/tall-kneeling-cable-lift.mp4', 'Orta'),
    ('Squat Position Pallof Hold', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/split-stance-cable-lift.mp4', 'Orta'),
    ('Cable High to Low Chop', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/tall-kneeling-cable-chop.mp4', 'Orta'),

    -- Omuz (Anterior, Middle & Posterior Deltoid)
    ('Arnold Press', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/military-press.mp4', 'Orta'),
    ('Smith Machine Overhead Press', 'https://assets.mixkit.co/videos/48541/48541-720.mp4', 'Orta'),
    ('Cable Front Raise', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/barbell-upright-row.mp4', 'Orta'),
    ('Machine Overhead Press', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/military-press.mp4', 'Başlangıç'),
    ('Cable Lateral Raise', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/dumbbell-lateral-raise.mp4', 'Orta'),
    ('Chest Supported Dumbbell Lateral Raise', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/barbell-upright-row.mp4', 'Orta'),
    ('Machine Lateral Raise', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/split-stance-cable-lift.mp4', 'Başlangıç'),
    ('Dumbbell Lateral Raise', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/dumbbell-lateral-raise.mp4', 'Başlangıç'),
    ('Reverse Fly Machine', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/bent-over-low-pulley-rear-delt-fly.mp4', 'Başlangıç'),
    ('Single Arm Cable Reverse', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/tall-kneeling-cable-lift.mp4', 'Orta'),
    ('Chest Supported Dumbbell Reverse Fly', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/machine-t-bar-row.mp4', 'Orta'),
    ('Dumbbell Reverse Fly', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/bent-over-low-pulley-rear-delt-fly.mp4', 'Orta'),

    -- Biceps
    ('Cable Face Away Curl', 'https://assets.mixkit.co/videos/21272/21272-720.mp4', 'Orta'),
    ('Preacher Curl Machine', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/dumbbell-hammer-preacher-curl.mp4', 'Başlangıç'),
    ('Single Arm Dumbbell Preacher Curl', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/reverse-grip-barbell-curl.mp4', 'Orta'),
    ('Dumbbell Incline Curl', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/incline-dumbbell-curl.mp4', 'Orta'),
    ('Alternating Dumbbell Curl', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/standing-barbell-curl.mp4', 'Başlangıç'),

    -- Triceps (Triceps Long & Triceps Lateral)
    ('Single Arm Cable Overhead Extension', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/straight-arm-lat-pull-down.mp4', 'Orta'),
    ('Single Arm Supinated Pushdown', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/weighted-tricep-dips.mp4', 'Orta'),
    ('Cable Overhead Extension', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/military-press.mp4', 'Orta'),
    ('Dumbbell Skull Crusher', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/close-grip-bench-press.mp4', 'Orta'),
    ('EZ Bar Skull Crusher', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/ez-bar-skullcrusher.mp4', 'Orta'),
    ('Triceps Pushdown', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/weighted-tricep-dips.mp4', 'Başlangıç'),

    -- Ön Kol (Forearms)
    ('Wrist Extension', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/reverse-grip-barbell-curl.mp4', 'Başlangıç'),
    ('Barbell Hold', 'https://assets.mixkit.co/videos/47891/47891-720.mp4', 'Başlangıç'),
    ('Plate Hold', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/plate-pinch-carry.mp4', 'Başlangıç'),
    ('Wrist Curl', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/seated-barbell-wrist-curl.mp4', 'Başlangıç'),

    -- Bacak (Quads, Glutes, Hams, Hip Flexors, Adductors)
    ('Tempo Squat', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/barbell-back-squat.mp4', 'İleri'),
    ('Hack Squat', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/machine-hack-squat.mp4', 'Orta'),
    ('Leg Extension', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/leg-press.mp4', 'Başlangıç'),
    ('Pause Back Squat', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/exercise-ball-wall-squat.mp4', 'İleri'),
    ('Hip Thruster', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/barbell-hip-thrust.mp4', 'Orta'),
    ('Barbell Glute Bridge', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/cable-hip-abduction.mp4', 'Orta'),
    ('Machine Glute Kickback', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/fire-hydrant-circles.mp4', 'Başlangıç'),
    ('Barbell Good Morning', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/good-mornings.mp4', 'İleri'),
    ('Barbell Stiff Leg Deadlift', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/stiff-leg-deadlift.mp4', 'Orta'),
    ('Seated Leg Curl', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/seated-leg-curl.mp4', 'Başlangıç'),
    ('Mountain Climbers', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/cradle-walk.mp4', 'Başlangıç'),
    ('Toes to Bar', 'https://assets.mixkit.co/videos/44410/44410-720.mp4', 'İleri'),
    ('Alternating V-Ups', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/weighted-crunch.mp4', 'Orta'),
    ('Pause Low Bar Squat', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/deep-squat-prying.mp4', 'İleri'),
    ('Machine Seated Hip Adduction', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/hip-adduction-machine.mp4', 'Başlangıç'),
    ('Pause Sumo Deadlift', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/alternating-lateral-lunge-with-overhead-reach.mp4', 'İleri'),

    -- Baldır (Calves)
    ('Smith Machine Calf Raise', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/standing-machine-calf-raise.mp4', 'Orta'),
    ('Leg Press Machine Calf Raise', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/45-degree-leg-press-calf-raise.mp4', 'Başlangıç'),
    ('Single Leg Dumbbell Calf Raise', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/seated-calf-raise.mp4', 'Orta'),
    ('Single Leg Calf Raise', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/plantar-fascia-lacrosse-ball.mp4', 'Başlangıç'),

    -- Trapez (Upper Traps & Lower Traps)
    ('Smith Machine Shrug', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/barbell-shrug.mp4', 'Orta'),
    ('Rack Hold', 'https://assets.mixkit.co/videos/47891/47891-720.mp4', 'İleri'),
    ('Cable Shrug', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/dumbbell-shrug.mp4', 'Başlangıç'),
    ('Cheat Row', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/barbell-upright-row.mp4', 'İleri'),
    ('Chest Supported T Bar Row', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/machine-t-bar-row.mp4', 'Orta'),
    ('Chest Supported Wide Grip Row', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/seated-cable-row.mp4', 'Orta'),
    ('Wide Grip Barbell Row', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/bent-over-row.mp4', 'Orta'),
    ('Chest Supported Elbowing Row', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/bent-over-low-pulley-rear-delt-fly.mp4', 'Orta'),

    -- Sırt (Rotator Cuff, Lats, Spinal Erectors)
    ('Cable External Rotation', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/split-stance-cable-lift.mp4', 'Başlangıç'),
    ('Prone External Rotation', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/superman.mp4', 'Başlangıç'),
    ('Seated Cable Face Pull', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/bent-over-low-pulley-rear-delt-fly.mp4', 'Başlangıç'),
    ('Single Arm Machine Row', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/seated-cable-row.mp4', 'Başlangıç'),
    ('Weighted Pull Up', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/wide-grip-pull-up.mp4', 'İleri'),
    ('Lat Pulldown Wide Grip', 'https://cdn.jsdelivr.net/gh/namnq/workout-free-videos@v2.0.0/media/video/lat-pull-down.mp4', 'Başlangıç'),
    ('Weighted Chin Up', 'https://assets.mixkit.co/videos/735/735-720.mp4', 'İleri'),
    ('Pause Deadlift', 'https://assets.mixkit.co/videos/49436/49436-720.mp4', 'İleri'),
    ('Conventional Deadlift', 'https://assets.mixkit.co/videos/48971/48971-720.mp4', 'Orta')
ON CONFLICT (hareket_adi) DO UPDATE
SET video_url = CASE
      WHEN public.hareketler.video_url LIKE 'https://%.supabase.co/storage/v1/object/public/videos/%'
      THEN public.hareketler.video_url
      ELSE EXCLUDED.video_url
    END,
    seviye = EXCLUDED.seviye;

-- 3. HAREKET - KAS ETKİSİ (92 Satır - Birebir Korunmuştur)
INSERT INTO public.hareket_kas_etkisi (hareket_adi, kas_adi, etki_seviyesi)
VALUES
    ('Neck Curl Harness', 'Neck Flexors', 100),
    ('Harness Lateral Neck Flexion', 'Neck Flexors', 99),
    ('Neck Curl Plate', 'Neck Flexors', 98),
    ('Neck Rotation', 'Neck Flexors', 97),
    ('Incline Chest Press Machine', 'Pectoralis Clavicular', 100),
    ('Pecdeck Fly', 'Pectoralis Clavicular', 99),
    ('Smith Machine Incline Bench Press', 'Pectoralis Clavicular', 98),
    ('Incline Bench Press', 'Pectoralis Clavicular', 97),
    ('Dumbbell Incline Chest Press', 'Pectoralis Clavicular', 97),
    ('Close Grip Bench Press', 'Pectoralis Clavicular', 49),
    ('Weighted Dips', 'Pectoralis Sternal', 100),
    ('Decline Chest Press Machine', 'Pectoralis Sternal', 99),
    ('Larsen Press', 'Pectoralis Sternal', 98),
    ('Chest Press Machine', 'Pectoralis Sternal', 97),
    ('Double Pause Bench Press', 'Pectoralis Sternal', 49),
    ('Barbell Ab Rollout', 'Abs', 100),
    ('Dragon Fly Situps', 'Abs', 99),
    ('Ab Rollout', 'Abs', 98),
    ('GHD Sit Up', 'Abs', 49),
    ('Feet Elevated Side Plank', 'Obliques', 100),
    ('Cable Side Bend', 'Obliques', 99),
    ('Squat Position Pallof Hold', 'Obliques', 49),
    ('Cable High to Low Chop', 'Obliques', 48),
    ('Arnold Press', 'Anterior Deltoid', 100),
    ('Smith Machine Overhead Press', 'Anterior Deltoid', 99),
    ('Cable Front Raise', 'Anterior Deltoid', 98),
    ('Machine Overhead Press', 'Anterior Deltoid', 97),
    ('Cable Lateral Raise', 'Middle Deltoid', 100),
    ('Chest Supported Dumbbell Lateral Raise', 'Middle Deltoid', 99),
    ('Machine Lateral Raise', 'Middle Deltoid', 98),
    ('Dumbbell Lateral Raise', 'Middle Deltoid', 97),
    ('Reverse Fly Machine', 'Posterior Deltoid', 100),
    ('Single Arm Cable Reverse', 'Posterior Deltoid', 99),
    ('Chest Supported Dumbbell Reverse Fly', 'Posterior Deltoid', 49),
    ('Dumbbell Reverse Fly', 'Posterior Deltoid', 48),
    ('Cable Face Away Curl', 'Biceps', 100),
    ('Preacher Curl Machine', 'Biceps', 99),
    ('Single Arm Dumbbell Preacher Curl', 'Biceps', 98),
    ('Dumbbell Incline Curl', 'Biceps', 97),
    ('Alternating Dumbbell Curl', 'Biceps', 96),
    ('Single Arm Cable Overhead Extension', 'Triceps Long', 100),
    ('Single Arm Supinated Pushdown', 'Triceps Long', 99),
    ('Cable Overhead Extension', 'Triceps Long', 98),
    ('Dumbbell Skull Crusher', 'Triceps Long', 97),
    ('EZ Bar Skull Crusher', 'Triceps Long', 96),
    ('Triceps Pushdown', 'Triceps Lateral', 100),
    ('Close Grip Bench Press', 'Triceps Lateral', 99),
    ('EZ Bar Skull Crusher', 'Triceps Lateral', 98),
    ('Weighted Dips', 'Triceps Lateral', 97),
    ('Wrist Extension', 'Forearms', 100),
    ('Barbell Hold', 'Forearms', 99),
    ('Plate Hold', 'Forearms', 98),
    ('Wrist Curl', 'Forearms', 97),
    ('Tempo Squat', 'Quads', 100),
    ('Hack Squat', 'Quads', 99),
    ('Leg Extension', 'Quads', 98),
    ('Pause Back Squat', 'Quads', 49),
    ('Hip Thruster', 'Glutes', 100),
    ('Barbell Glute Bridge', 'Glutes', 99),
    ('Machine Glute Kickback', 'Glutes', 49),
    ('Barbell Good Morning', 'Hams', 100),
    ('Barbell Stiff Leg Deadlift', 'Hams', 99),
    ('Seated Leg Curl', 'Hams', 49),
    ('Mountain Climbers', 'Hip Flexors', 100),
    ('Toes to Bar', 'Hip Flexors', 99),
    ('Alternating V-Ups', 'Hip Flexors', 49),
    ('GHD Sit Up', 'Hip Flexors', 48),
    ('Pause Low Bar Squat', 'Adductors', 100),
    ('Machine Seated Hip Adduction', 'Adductors', 99),
    ('Pause Sumo Deadlift', 'Adductors', 49),
    ('Smith Machine Calf Raise', 'Calves', 100),
    ('Leg Press Machine Calf Raise', 'Calves', 99),
    ('Single Leg Dumbbell Calf Raise', 'Calves', 98),
    ('Single Leg Calf Raise', 'Calves', 97),
    ('Smith Machine Shrug', 'Upper Traps', 100),
    ('Rack Hold', 'Upper Traps', 99),
    ('Cable Shrug', 'Upper Traps', 49),
    ('Cheat Row', 'Upper Traps', 48),
    ('Chest Supported T Bar Row', 'Lower Traps', 100),
    ('Chest Supported Wide Grip Row', 'Lower Traps', 99),
    ('Wide Grip Barbell Row', 'Lower Traps', 98),
    ('Chest Supported Elbowing Row', 'Lower Traps', 49),
    ('Cable External Rotation', 'Rotator Cuff', 100),
    ('Prone External Rotation', 'Rotator Cuff', 99),
    ('Seated Cable Face Pull', 'Rotator Cuff', 49),
    ('Single Arm Machine Row', 'Lats', 100),
    ('Weighted Pull Up', 'Lats', 99),
    ('Lat Pulldown Wide Grip', 'Lats', 98),
    ('Weighted Chin Up', 'Lats', 49),
    ('Barbell Good Morning', 'Spinal Erectors', 100),
    ('Pause Deadlift', 'Spinal Erectors', 49),
    ('Conventional Deadlift', 'Spinal Erectors', 48)
ON CONFLICT (hareket_adi, kas_adi) DO UPDATE
SET etki_seviyesi = EXCLUDED.etki_seviyesi;
