// LAHMACUNBLOX — %100 Türkçe Platform Sözlüğü (Sadece Türkiye Topluluğu İçin)
(function () {
  const LANGUAGES = [
    { code: 'tr', flag: '🇹🇷', label: 'Türkçe' }
  ];

  const TR = {
    brand_sub: 'Türkiye\'nin 3D Oyun ve İnşa Evreni',
    login_tab: 'Giriş Yap',
    signup_tab: 'Kayıt Ol',
    username_ph: 'Kullanıcı Adı',
    password_ph: 'Şifre',
    login_btn: 'LahmacunBlox\'a Giriş Yap',
    signup_btn: 'Ücretsiz Hesap Oluştur',
    auth_tagline: 'LahmacunStudio ile hayalindeki 3D oyunları kur, gerçekçi 3D karakterini ücretsiz ekipmanlarla donat, FPS modunda ve çok oyunculu odalarda oyna!',
    err_invalid_credentials: 'Kullanıcı adı veya şifre hatalı.',
    err_account_banned: 'Bu hesap askıya alınmıştır.',
    err_username_format: 'Kullanıcı adı 3–20 harf veya rakam olmalıdır.',
    err_password_short: 'Şifre en az 4 karakter olmalıdır.',
    err_username_taken: 'Bu kullanıcı adı zaten alınmış.',
    err_founder_only: 'Yalnızca Kurucu hesabına özeldir.',
    err_admin_only: 'Yalnızca yetkili yöneticiler erişebilir.',

    // Üst Menü & Başlıklar
    nav_discover: 'Oyunlar',
    nav_avatar: 'Karakter',
    nav_marketplace: 'Ücretsiz Katalog',
    nav_social: 'Sosyal & Gruplar',
    nav_creations: 'Projelerim',
    nav_studio: 'LahmacunStudio',
    nav_admin: 'Yönetici Paneli',
    nav_logout: 'Çıkış',
    search_ph: 'Oyun, geliştirici veya kategori ara...',
    server_online: 'Çok Oyunculu Çevrimiçi',
    server_local: 'Çevrimdışı Yerel Mod',
    dl_banner_text: 'LahmacunBlox Windows (.EXE), LahmacunStudio (.EXE) ve Android (.APK) sürümlerini ücretsiz indir!',

    // Keşfet & Oyun Detayları (Baseplate Yok!)
    hero_title: 'Hayal Et, Üret ve Arkadaşlarınla Oyna.',
    hero_desc: 'Başlangıç Adası\'na katıl veya LahmacunStudio\'daki Türkçe AI Asistanı ve GUI Studio ile kendi oyununu sıfırdan yaratıp yayınla — her şey tamamen ücretsiz!',
    hero_cta_studio: 'LahmacunStudio\'yu Aç',
    hero_cta_tutorial: 'Başlangıç Adasını Oyna',
    filter_all: 'Tüm Oyunlar',
    filter_popular: 'Popüler',
    filter_top: 'En Çok Oynanan',
    filter_new: 'Yeni Yayınlanan',
    filter_favorites: 'Favorilerim',
    cat_all: 'Tüm Türler',
    cat_tutorial: 'Başlangıç',
    cat_sandbox: 'Serbest İnşa',
    cat_adventure: 'Macera',
    cat_racing: 'Araç & Yarış',
    cat_obby: 'Obby Parkur',
    cat_roleplay: 'Rol Yapma',
    studio_required_note: 'LahmacunStudio üzerinden yayınladığın tüm oyunlar anında bu vitrinde listelenir!',
    world_tutorial_title: 'LahmacunBlox Başlangıç Adası',
    world_tutorial_desc: 'Klasik R6 karakterini kontrol et, Linked Sword kılıcını ve Jetpack\'i dene, spor aracı sürerek Bitiş Kupasına ulaş!',
    badge_official_tutorial: 'RESMİ BAŞLANGIÇ',
    badge_community_game: 'TOPLULUK OYUNU',
    play_btn: 'Oyna',
    details_btn: 'Sunucular',
    by_creator: 'yapımcı:',
    active_players: 'Aktif Oyuncu',
    total_visits: 'Ziyaret',
    like_btn: 'Beğen',
    fav_btn: 'Favorilere Ekle',
    servers_title: 'Aktif Çok Oyunculu Odalar',
    join_public_btn: 'Açık Sunucuya Katıl',
    create_vip_btn: 'Ücretsiz Özel Oda Kur',
    join_code_ph: 'Özel Oda Kodunu Gir...',
    join_code_btn: 'Kodla Katıl',
    no_servers_yet: 'Henüz açık oda yok — ilk sunucuyu başlatmak için Oyna butonuna tıkla!',

    // Gerçekçi 3D Eklemli Karakter Sistemi
    avatar_title: 'Gerçekçi 3D Karakter & Ekipman Atölyesi',
    save_outfit_btn: 'Kombini Kaydet',
    rig_r6: 'Gerçekçi 15-Eklem Atletik Karakter',
    preview_drag_hint: 'Karakteri 360° döndürmek için fareyle sürükle • Gerçekçi Eklemli 3D Model',
    sec_presets: 'Hazır Karakter Stilleri & Kayıtlı Kombinler',
    sec_colors: 'Cilt Tonu ve Kıyafet Renkleri',
    limb_head: 'Cilt Tonu',
    limb_torso: 'Üst Kıyafet',
    limb_larm: 'Sol Kol',
    limb_rarm: 'Sağ Kol',
    limb_lleg: 'Sol Pantolon',
    limb_rleg: 'Sağ Pantolon',
    sec_hair: 'Saç Modelleri',
    sec_hats: 'Başlıklar, Gözlükler & Kasklar (Ücretsiz)',
    sec_faces: 'Yüz & Göz İfadesi',
    sec_shirts: 'Ceket / Zırh Stili & Desen Tasarımcı',
    sec_back: 'Sırt Ekipmanları',
    sec_trails: 'Efekt & Auralar',
    pixel_studio_title: '8x8 Özel Göğüs Arması Tasarımcısı',
    pixel_studio_hint: 'Sol tık: Boya • Sağ tık: Sil',
    clear_btn: 'Temizle',
    none_opt: 'Yok',

    // Ücretsiz Katalog
    market_title: 'Ücretsiz Karakter & Silah Kataloğu',
    mcat_all: 'Tüm Eşyalar',
    mcat_hat: 'Başlık & Kasklar',
    mcat_wear: 'Sırt Aksesuarları',
    mcat_fx: 'İz & Auralar',
    mcat_gear: 'Sırt Çantası Silah & Eşyalar',
    free_tag: 'ÜCRETSİZ',
    equipped_btn: 'Kuşanıldı',
    equip_btn: 'Ücretsiz Kuşan',

    // Sosyal & Gruplar
    social_title: 'Türk Oyuncu Topluluğu, Sohbet & Gruplar',
    friends_list: 'Oyuncular & Arkadaşlar',
    add_friend: 'Arkadaş Ekle',
    accept_friend: 'Kabul Et',
    remove_friend: 'Çıkar',
    dm_title: 'Özel & Grup Mesajları',
    dm_ph: 'Mesajını yaz...',
    send_btn: 'Gönder',
    groups_title: 'Klanlar & Gruplar',
    create_group_btn: '+ Yeni Grup Oluştur',
    group_name_ph: 'Grup Adı...',
    group_desc_ph: 'Grup Açıklaması...',
    join_group_btn: 'Gruba Katıl',
    profile_bio_label: 'Profil Durumum',
    save_bio_btn: 'Kaydet',

    // Projelerim
    creations_title: 'LahmacunStudio Projelerim',
    open_in_studio_hint: 'Kendi 3D oyunlarını, GUI ekranlarını ve scriptlerini LahmacunStudio ile ücretsiz geliştir.',
    new_project_btn: '+ Yeni LahmacunStudio Projesi',
    import_project_btn: '.blox / .rbxl / .rbxm İçe Aktar',
    export_exe_btn: '.EXE Paketle',
    delete_btn: 'Sil',

    // Yönetici Paneli
    admin_title: 'Yönetici & Moderasyon Merkezi',
    stat_users: 'Kayıtlı Oyuncu',
    stat_online: 'Çevrimiçi',
    stat_games: 'Yayınlanan Oyun',
    stat_servers: 'Aktif Oda',
    stat_reports: 'Açık Rapor',
    adm_users_sec: 'Kullanıcı Yönetimi',
    adm_games_sec: 'Oyun Moderasyonu',
    adm_reports_sec: 'Güvenlik Bildirimleri',
    adm_warn: 'Uyar',
    adm_ban: 'Yasakla',
    adm_unban: 'Yasağı Aç',
    adm_remove_game: 'Kaldır',
    adm_restore_game: 'Geri Yükle',
    adm_resolve: 'Çözüldü',

    // Oyun İçi HUD & ESC Menüsü
    hud_quests: 'Aktif Görevler',
    quest_explore_baseplate: 'Haritayı Keşfet ve Kupaya Ulaş',
    quest_collect_5_coins: 'Köprüdeki Parlayan Yıldızları Topla',
    quest_reach_trophy: 'Spor Araçla Bitiş Kupasına Ulaş',
    world_tutorial_title: 'Nasıl Oynanır? — Başlangıç Eğitimi',
    world_tutorial_desc: 'Gerçekçi 3D karakterini kontrol et, [V] ile Birinci Şahıs (FPS) kamerasına geç, silahları kuşan ve spor araba sür!',
    tut_npc_welcome: 'LahmacunBlox\'a hoş geldin! Köprüden geç, üst terastan Linked Sword ve Jetpack al, araçla Bitiş Kupasına sür!',
    vehicle_prompt: 'Araca Binmek / İnmek için [E] tuşuna bas',
    chat_ph: 'Bu oyundaki oyuncularla konuşmak için / tuşuna bas...',
    esc_people: 'Oyuncular',
    esc_settings: 'Ayarlar',
    esc_achievements: 'Başarımlar',
    esc_help: 'Kontroller',
    esc_reset: 'Karakteri Sıfırla',
    esc_leave: 'Oyundan Çık',
    esc_resume: 'Oyuna Dön',
    esc_cancel_btn: 'Vazgeç',
    music_title: 'Arka Plan Müziği',
    import_report: '{n} parça içe aktarıldı ({m} özel mesh blok olarak dönüştürüldü, {s} betik eklendi).{t}',
    import_terrain: ' Arazi verisi aktarıldı.',
    import_login_first: 'Dosya içe aktarmak için önce giriş yapın.',
    esc_confirm_leave_title: 'Oyundan Çıkılsın mı?',
    esc_confirm_leave_desc: 'Ana ekrana dönmek için [Enter] veya [L] tuşuna, oyuna devam etmek için [ESC] tuşuna bas.',
    esc_confirm_reset_title: 'Karakter Sıfırlansın mı?',
    esc_confirm_reset_desc: 'Kontrol noktasında yeniden doğmak için [Enter] veya [R] tuşuna, iptal için [ESC] tuşuna bas.',
    set_cam_mode: 'Kamera Modu',
    set_shiftlock: 'Shift-Lock Nişangahı',
    set_sens: 'Fare Hassasiyeti',
    set_fov: 'Görüş Açısı (FOV)',
    set_volume: 'Ses Efektleri Seviyesi',
    set_gfx_mode: 'Grafik Modu',
    set_gfx_quality: 'Grafik Kalitesi (1–10)',
    set_shadows: 'Gerçek Zamanlı Gölgeler',
    set_fps: 'FPS ve Performans Sayacı',
    set_fullscreen: 'Tam Ekran Pencere',
    on: 'Açık',
    off: 'Kapalı',
    auto: 'Otomatik',
    manual: 'Manuel',

    // LahmacunStudio Sekmeleri & Araçları
    st_home: 'GİRİŞ',
    st_model: 'MODEL',
    st_gui: 'GUI STUDIO',
    st_terrain: '3D ARAZİ',
    st_avatar: 'R6 & NPC',
    st_editors: 'ANİM & SES',
    st_ai: 'YAPAY ZEKÂ (AI)',
    st_test: 'TEST & YAYINLA',
    st_new: 'Yeni',
    st_open: 'Aç',
    st_save: 'Kaydet',
    st_select: 'Seç',
    st_move: 'Taşı',
    st_scale: 'Boyut',
    st_rotate: 'Döndür',
    st_duplicate: 'Çoğalt',
    st_delete: 'Sil',
    st_undo: 'Geri Al',
    st_redo: 'İleri Al',
    st_play: 'Test Et (F5)',
    st_play_here: 'Buradan Test (F6)',
    st_stop: 'Durdur',
    st_publish: 'Oyunu Yayınla',
    st_export_exe: '.EXE Paketle',
    st_terrain_gen: '3D Arazi Üret',
    st_terrain_raise: 'Tepe Yükselt',
    st_terrain_lower: 'Vadi Oy',
    st_terrain_flatten: 'Düzleştir',
    st_anim_editor: 'R6 Poz & Animasyon',
    st_sound_editor: 'Ses Sentezleyici',
    st_ai_prompt_ph: 'AI Asistana söyle: "Futbol stadyumu yap", "Şehir ve arabalar kur", "10 aşamalı obby yap", "Asansör scripti yaz"...',
    st_ai_generate_world: 'AI Çalıştır / Üret',
    st_ai_add_npc: 'R6 Rehber NPC Ekle',
    st_ai_debug: 'Sahneyi Denetle & Optimize Et',
    st_ai_bot_test: 'Otomatik Test Başlat',
    st_toolbox: 'Araç Kutusu',
    st_explorer: 'Gezgin (Explorer)',
    st_properties: 'Özellikler (Properties)',
    st_output: 'Çıktı & Konsol',
    st_api_docs: 'LahmacunScript Rehberi'
  };

  function t(key) {
    if (!key) return '';
    return TR[key] ?? key;
  }

  function applyTranslations() {
    document.documentElement.lang = 'tr';
    document.documentElement.dir = 'ltr';
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n');
      if (k) el.textContent = t(k);
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => {
      const k = el.getAttribute('data-i18n-ph');
      if (k) el.setAttribute('placeholder', t(k));
    });
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      const k = el.getAttribute('data-i18n-title');
      if (k) el.setAttribute('title', t(k));
    });
  }

  function setLanguage() {
    applyTranslations();
    if (window.app?.onLanguageChanged) window.app.onLanguageChanged('tr');
  }

  window.I18N = { LANGUAGES, t, getLang: () => 'tr', setLanguage, applyTranslations };
})();
