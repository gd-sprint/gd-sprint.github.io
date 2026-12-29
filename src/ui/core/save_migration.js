/* save_migration.js — dersler İngilizce adlara geçmeden önce yazılmış kayıtlı kodu yeni adlara çevirir.
   app.js her kayıtta bir kez çalıştırır (state.ad). Yorumlara dokunmaz; tabloda olmayan ad olduğu gibi kalır. */
(function (root) {
  'use strict';
  const T = new Map(
    'ACIK OPEN|ACILIYOR OPENING|KAPALI CLOSED|KILITLI LOCKED|ALTIN GOLD|ATIS_BEKLEME SHOOT_COOLDOWN|Altinlar Coins|Altinli Golden|Araba Car|AtesKilici FireSword|Ayarlar Settings|BEKLEME COOLDOWN|BOS EMPTY|BUTCE BUDGET|Balta Axe|Baslik Title|Bekleme Cooldown|Boya Paint|CAN HEALTH|Can Health|CanBar HealthBar|CanYazisi HealthLabel|Canli Creature|Cocuk Child|DALGALAR WAVES|DASH_BEKLEME DASH_COOLDOWN|DASH_HIZ DASH_SPEED|DASH_SURE DASH_TIME|DEVRIYE PATROL|DEVRIYE_HIZ PATROL_SPEED|DEVRIYE_MESAFE PATROL_DISTANCE|DOKUNULMAZ_SURE INVINCIBLE_TIME|DOLUM RELOAD_TIME|DON TURN|DONMA FREEZE_TIME|DON_HIZ TURN_SPEED|DUR STOP|DUSMAN_HIZ ENEMY_SPEED|DUSUS_KAT FALL_MULTIPLIER|DUVAR_ITME WALL_PUSH|Daire Circle|DemirKapi IronDoor|Devam Resume|Dunya World|Durum State|Dusman Enemy|DusmanVerisi EnemyData|Dusmanlar Enemies|Duvar Wall|EKRAN SCREEN|EZ SQUASH|El Hand|Envanter Inventory|Esya Item|EsyaVerisi ItemData|Etki Effect|Ev House|Fener Lantern|GERI_TEPME KNOCKBACK|GORUS SIGHT_RANGE|Ganimet Loot|HARF LETTERS|HAVADA AIRBORNE|HAVA_IVME AIR_ACCELERATION|HIZ SPEED|Havuz Pool|IKSIR POTION|ILERI_BAKIS LOOK_AHEAD|IVME ACCELERATION|Isik Light|Izgara Grid|KALP HEART|KAMERA_TAKIP CAMERA_FOLLOW|KARAR REASON|KAYMA SLIDE|KAYMA_HIZ SLIDE_SPEED|KILIT LOCK|KILIT_SURE LOCK_TIME|KIRMIZI RED|SARI YELLOW|YESIL GREEN|KOMBO_SURE COMBO_TIME|KOS RUN|KOSU RUN|KOVALA CHASE|KOVALAMA_HIZ CHASE_SPEED|Kalem Pen|Kalp Heart|Kapak Lid|Kapi Door|Kar Snow|Karakter Character|Kare Square|Kasa Safe|Kilic Sword|Kilit Lock|Kol Arm|Komut Command|KoyKomutu PlaceCommand|Kule Tower|Kutu Box|Kuyruk Queue|MAKS MAX|MAKS_CAN MAX_HEALTH|MAKS_DUSUS MAX_FALL_SPEED|MAKS_MERMI MAX_BULLETS|MAKS_ODA MAX_ROOMS|MERMI_HIZ BULLET_SPEED|MERMI_OMUR BULLET_LIFETIME|MermiVerisi BulletData|Mermiler Bullets|Mermi Bullet|Namlu Muzzle|Nokta Point|OLU DEAD|Oklar Arrows|Ork Orc|Oyun Game|Oyuncu Player|Oyuncular Players|PARLAMA FLASH|Pil Battery|SABLON TEMPLATE|SAG RIGHT|SALDIR ATTACK|SALDIRI_MESAFE ATTACK_RANGE|SALDIRI_SURE ATTACK_TIME|SARSINTI_AZALMA SHAKE_DECAY|SERSEM STUNNED|SEVIYE LEVEL|SEVIYE_BOYUT LEVEL_SIZE|SONME FADE|SURE DURATION|SURTUNME FRICTION|Sanal Virtual|Sandik Chest|Sayac Counter|SefOrk OrcChief|Sekil Shape|Silah Weapon|Skor Score|SonBoss FinalBoss|Sonuc Result|TAMPON BUFFER|TEPE_HIZ APEX_SPEED|TEPE_KAT APEX_MULTIPLIER|TOPARLA RECOVERY|Tarihce History|Torba Bag|Tuzak Trap|UYKU SLEEP|UZAT STRETCH|Veri Data|YERCEKIMI GRAVITY|YERDE GROUNDED|YOL PATH|YONLER DIRECTIONS|YUKSEKLIK HEIGHT|Yarasa Bat|Yay Bow|Yazi Text|Yonetici Manager|ZIPLAMA JUMP_VELOCITY|Zamanlayici TimerNode|Zehir Poison|Zirhli Armored|Ses Sound|Yarat Spawn|_aktif _active|_altin_alindi _on_gold_taken|_aralik _interval|_arttir _increase|_asagi _down|_bekleme _wait|_biri_oldu _on_someone_died|_birikim _accumulated|_bitir _finish|_bolum_sec _select_level|_bos _free|_dalgalar _waves|_degis _change|_dogan _spawned_count|_dusman_oldu _on_enemy_died|_eski _old|_gecmis _undo_stack|_gelecek _redo_stack|_gorevler _quests|_hareket _movement|_harita _map|_hasar _damage|_hucre _cell_size|_kaynak _source|_menzil _range|_ses _sound|_sira _heap|_sure _duration|_toplam _sum|_tur _kind|_uret _create|_yaz _write|_yazi _label|_yer _place|_zaman_doldu _on_timeout|_zirh _armor|ac open|_ac _open|aci angle|acik open_list|acildi opened|ad name|aday candidate|adet amount|adim step|adim_sayisi step_count|adlar names|ag net|agir heavy|agirlik weight|aktifler active_items|al take|alabilir can_take|alan area|ali ali|alindi taken|alt bottom|altin gold|altin_degisti gold_changed|altin_geldi gold_received|altyazi subtitle|anahtar key|ara search|aralik interval|aranan target|arkadan_mi is_behind|artir increase|asama phase|asil original|ates fire|ates_durumu fire_state|ates_et shoot|atis shot_timer|atis_kalan shot_cooldown_left|ayar setting|ayar_oku read_setting|azalt decrease|bagir shout|baglar connections|bakis facing|bant band|bar_genisligi bar_width|bas start|basamak digit|baslangic start|basili pressed|basla start_game|basti pressed_down|bedel cost|bekle wait|bekleme cooldown|ben my_pos|ben_x my_x|benim mine|bir_adim one_step|bir_fazla plus_one|birak release|birikim accumulated|biriktir accumulate|birlestir merge_lists|bitenler finished_ones|bitir finish|bitmis is_finished|bitti finished|blokla block|bloklandi blocked|bolge region|bolge_sayisi region_count|bolum level|bomba bomb|bos empty|bos_harita empty_map|bos_mu is_empty_slot|bosalt clear_all|bosluk gap|boss_dovusu boss_fight|boss_say count_bosses|boy height|boya paint|boylar sizes|boyut size|bul find_index|butce budget|buyu spell|buyu_yap cast_spell|cagri call_count|cakisir overlaps|caldi rang|calis work|calistir run_command|can health|can_bari health_bar|can_degisti health_changed|can_goster show_health|can_kazandi gained_health|can_metni health_text|can_orani health_ratio|can_rengi health_color|can_yaz write_health|can_yazisi health_label|canlar healths|canli alive|canli_dusmanlar living_enemies|canlilar living|canta bag|carp hit|carpan multiplier|carpim product|carpisma collision|cek pull|cevap answer|cevir convert|cift_say count_even|ciftsiz odd_one|cizim drawing|cocuk_sayisi child_total|cocuklar children|cogalt duplicate_items|cok many|coz solve|cozuldu solved|dakika minutes|dalga wave|dalga_yap make_wave|dalgalar waves|darbe blow|darbeler hits|dash_atiyor is_dashing|dash_bekleme dash_cooldown_left|dash_hakki can_dash|dash_hizi dash_speed|dash_kalan dash_time_left|dash_mesafe dash_distance|dash_olur can_start_dash|dash_sonu dash_end|deger value|degerler values|degisti changed|deneme attempts|derece degrees|derinlik depth|devriye patrol|diken spike|dikene_basti hit_spike|dinle listen|dinleyen listener|dizi list|dogan spawned_count|dogdu spawned|dogur spawn|doku_boyu texture_size|dokun touch|dokunulmaz invincible|dokuz_kare nine_cells|doldu filled|doldur fill|dolu full|doluyor filling|don turn|donma freeze_left|donma_suresi freeze_time_for|dugmeye_basildi on_button_pressed|durum state|durum_yazisi state_text|dusman enemy|dusman_guncelle update_enemy|dusman_oldu enemy_died|dusman_x enemy_x|dusmanlar enemies|dusme_hasari fall_damage|dusus fall_speed|dusus_suresi fall_time|duvar wall|duvar_hizi wall_speed|duvar_say count_walls|duvar_zipla wall_jump|duvarda on_wall|ece ece|efekt effect|ekip team|ekle add|ekran_kayma camera_shake_offset|ekranda_mi is_on_screen|eksik missing|eleman element|elit elite|emilen absorbed|emir command|en best|en_acil most_urgent|en_az least|en_az_para min_coins|en_buyuk largest|en_cok most|en_degerli most_valuable|en_fazla at_most|en_iyi best|en_iyi_canta best_bag|en_iyi_seri best_streak|en_kucuk smallest|en_kucukler smallest_items|en_onemli most_important|en_seri longest_streak|en_ucuz cheapest|en_ucuz_yol cheapest_path|en_ucuzu_al take_cheapest|en_yakin nearest|en_yakin_sandik nearest_chest|en_yakina_git go_to_nearest|enerji energy|es partner|esik threshold|eski old|esya item|esya_ekle add_item|esya_kullan use_item|esya_ver give_item|esyalar items|etiket tag|etki effect|etki_basladi effect_started|etki_bitti effect_ended|etki_ekle add_effect|etkiler effects|ev home|evre stage|evre_degisti stage_changed|ez squash|ezik squashed|faktoriyel factorial|fark difference|fark_eder is_noticeable|fici barrel|fiyat price|fiyatlar prices|ganimet loot|garanti guaranteed|gec change_state|gecen elapsed|gecenler passed|gecer_mi can_pass|gecici temp|gecmis history|gelecek upcoming|gelen incoming|gen width|genislik width|gerekli required|geri back|geri_al undo|geri_say countdown|geri_tepme knockback|gerisi rest|gez walk|gezilen visited|girdi_acik input_enabled|giris entrance|git go|gizli hidden_value|gor seen|gorev_bitti quest_finished|gorev_ekle add_quest|gorev_sayisi quest_count|gorulen seen|gorulenler seen_items|gorunur is_shown|goruyor can_see|goruyor_mu can_see|grup group|grupla group_by|guc power|guclendir power_up|gun day|gun_bitti day_ended|guncelle update|gunluk journal|hafiza memo|hak chances|halka ring|hamle move|harca spend|hareket movement|harita map|hasar damage|hasar_al take_damage|hasarlar damages|hat line|hava_hasari weather_damage|havada in_air|havuz pool|hazir ready_items|hedef target|hedef_bakis target_facing|hedef_gecerli is_target_valid|hedef_hiz target_speed|hedef_kirildi target_broken|hedef_sec choose_target|hedef_sirasi target_order|hedefler targets|hepsi_oldu all_dead|hepsini_dondur freeze_all|hiz speed|hiz_cizmesi speed_boots|hucre cell|ic inner|icinde inside|icinde_mi is_inside|iki_katina double_value|iki_tas two_stones|ikile twice|ikili_ara binary_search|ikiye_katla double_it|iksir potion|iksir_ic drink_potion|ileri forward|ileri_bak look_ahead|ilk first|ilk_adim first_step|ilk_bos first_free|ilk_buyuk first_greater|ilk_tekrar first_duplicate|in_asagi go_down|indi landed|indirim discount|indirimli discounted|inis landing|inis_sayisi landing_count|isabet hit_count|isi heat|isik light|isim name_text|isindi warmed_up|isler jobs|iste request|istek request|istekler requests|itme push|ivme acceleration|ivme_sec pick_acceleration|iyiles heal|iyilestir heal|iz trail|izle watch_enemy|kac_atis shots_needed|kac_gun days_needed|kac_karo tiles_needed|kac_tahmin guesses_needed|kac_tur turns_needed|kac_vurus hits_needed|kacan escaping|kacinci index_of|kadro roster|kalan remaining|kalip mold|kalkan shield|kalkan_yonu shield_direction|kam cam|kam_x cam_x|kamera camera|kamera_guncelle update_camera|kamera_x camera_x|kanat wing|kap container|kapasite capacity|kapi door|kapi_acildi door_opened|kapi_acilir door_opens|kapiya_dokun touch_door|kare tile|kare_listesi tile_list|kareler tiles|karo tile|kasa safe|kat multiplier|kaydet save|kayit record|kayit_adi save_name|kayma slide|kayma_hizi slide_speed|kaynak source|kaynak_x source_x|kaz dig|kazanan winner|kazanc earnings|kazandi won|kelime word|kelime_say count_words|kenar edge|kesilen cut|kez times|kilic sword|kilit lock_left|kilitli locked|kim who|kimden from_whom|kirik_at throw_broken|kok root|kol arm|kombo combo|kombo_kalan combo_time_left|kombo_puani combo_score|komsular neighbors|komut command|komutlar commands|konum position|konumlar positions|kopya copy|koridor corridor|kosu running|kosul condition|kritik critical|kucuk_cocuk smaller_child|kuleler towers|kullan use|kume group_set|kurban victim|kutu box|kutu_ac open_box|kutu_say count_boxes|kutular boxes|kuyruk queue|lamba lamp|liderler leaders|liste list|maddele bullet_points|maks max_value|maks_can max_health|maliyet cost|mayin_say count_mines|menu_kur build_menu|menzil reach|menzilde_mi is_in_range|merdiven stairs|merkez center|mermi bullet|mermi_degisti ammo_changed|mermi_hizi bullet_speed|mermi_isabet bullet_hit|mermi_noktasi muzzle_point|mermi_yeri bullet_spot|mermi_yurut move_bullets|mermiler bullets|mesafe distance|mesgul busy|metin text|metinden from_text|metne to_text|miknatis magnet|miktar amount|nabiz pulse|namlu muzzle|nereden came_from|notlar notes|oda room|oda_oy carve_room|odalar rooms|odul reward|odul_ver give_reward|odull rewarded|oku read|olay event|olaylar events|olcek stretch|oldu died|oldu_mu is_dead|oldurucu lethal|olen dead_one|olu_bolge dead_zone|olum death|omur lifetime|omurler lifetimes|on_floor on_floor|once before|onceki previous|oncelik priority|onde_mi is_ahead|one_al bring_to_front|onizle preview|onunde_mi is_in_front|oran ratio|orklar orcs|ork orc|orta mid|ortak shared|ortaklar common_items|ortalama average|oturt snap|oy carve|oylar votes|oynat play|oyuncu player|oyuncu_x player_x|para coins|para_toplandi coin_collected|paralar coin_list|parca piece|parlama flash_left|patla explode|patladi exploded|patlama explosion|piksel pixels|pil battery|pisir cook|puan score|puan_bildir report_score|puan_degisti score_changed|puan_ekle add_score|rakam_topla sum_digits|rapor report|rehber guide|rekor record_score|rekor_yaz write_record|renk color|sablon template|saga to_right|saglam solid|saldirabilir_mi can_attack|saldiran attacker|saldiri attack|sandik chest|sandik_ac open_chest|sandiklar chests|sans chance|sarjor magazine|sars shake|sarsinti shake|sarsinti_ayari shake_setting|satin_al buy|satir row|satirlar rows|say count_items|sayac counter|saydamlik opacity|sayi number|sayilar numbers|sayim tally|sec pick|sekme_ac open_tab|selam greeting|seri streak|sersem stunned|sert_indi landed_hard|ses sound|sessiz silent|seviye level|sifirla reset|sigar_mi fits|silah weapon|silahlar weapons|silinen removed|simdiki current|sinir limit|sinirla limit_speed|sira order|sira_bul find_rank|sirala sort_list|sirali sorted_list|sirali_mi is_sorted|sirayi_topla fix_heap|sirttan_mi is_backstab|skor score|skor_ekle add_score|skorlar scores|slime_oldu slime_died|sol left|sol_kenar left_edge|son last|son_hasar last_damage|son_kayit last_save|son_silah last_weapon|sonraki next_item|sonuc result|sonus fade|soyle say|soz promise|sure duration|sure_doldu time_up|surtun rub|surtunme friction|suru herd|surum version|sutun column|taban_hiz base_speed|tablo table|takas swap|takip follow|tamam done|tampon buffer|tarif recipe|tarihce history|tas stone|tasi move_to|tek_basim single_press|tekrar_eden duplicated|tekrar_gucu repeat_power|tekrar_var_mi has_duplicate|tekrarla repeat_text|telgraf telegraph|temizle clean|temizlendi cleared|tepede at_apex|ters reversed_list|tirman climb|toparla recover|topla sum_all|toplam total|toplam_agirlik total_weight|toplam_deger total_value|toplam_hasar total_damage|toplandi collected|torun_say count_descendants|travma trauma|tukendi depleted|tur kind|tur_say count_kinds|turdekiler items_of_kind|tus key|tus_birak release_key|tutar total_cost|tutun hold|ulasilan reached|uret create|uretilen created|us exponent|ust top|uygula apply|uygun suitable|uzaga far_away|uzak far|uzaklik distance|uzakliklar distances|uzunlar long_ones|var_mi exists|varsayilan default_value|ver give|veri data|veri_yap make_data|verilen given|vur hit|vurulan target_hit|vuruldu was_hit|vurus strike|vuruslar strikes|xp_seviye xp_level|yakin nearby|yakindakiler nearby_items|yakinlar near_ones|yakit fuel|yaklas approach|yanip_son blink|yap do_action|yarali wounded|yaricap radius|yas age|yasiyor_mu is_alive|yatay horizontal|yavasla slow_down|yay bow|yaz write|yazi label_text|yeni new_value|yeni_can new_health|yeni_dizi new_list|yeni_guc new_power|yeni_oyuncu new_player|yeni_puan new_score|yeni_rekor new_record|yeni_tampon new_buffer|yeni_vy new_vy|yer place|yer_bul find_place|yercekimi gravity|yerde on_ground|yerdeydi was_on_floor|yerler places|yeter_mi is_enough|yigin_mi is_heap|yildiz stars|yinele redo|yok missing|yol path|yol_bedeli path_cost|yol_bul find_path|yol_maliyeti path_cost|yol_say count_paths|yolu_cikar build_path|yon direction|yon_vektoru direction_vector|yuk height|yukari up|yukle load_game|yukseklik height|yukselt raise_level|yumusak smooth|yuru walk|yuvalar slots|yuzde percent|zamli raised_price|zaman time|zar dice|zar_sonucu dice_result|zehir poison|zemin ground|zemin_hizi ground_speed|zil bell|zil_cal ring_bell|zindan dungeon|zipla jump|zipla_turu jump_type|ziplama jump_velocity|ziplar jumps|ziplar_mi will_jump|zipliyor is_jumping|zirh armor|zirhli armored|ziyaret visited|zorluk difficulty|ilerle move_forward|saga_don turn_right|sola_don turn_left|onum_acik front_clear|sagim_acik right_clear|solum_acik left_clear|onum_guvenli front_safe|vida_al pick_up|vida_var has_screw|kapi_ac open_door|kapida at_door|kilit_ac unlock|sifre password|canta_bos bag_empty|nobetciler guards|ileri_git go_forward|kac how_many|sagim right_side|sag right|ogeler items|sozluk dictionary|digerleri others|hepsi all_items|kisi person|oyuncular players|karakterler characters|sinyal signal_name|gorev quest|gorevler quests|arayuz ui|ayarlar settings|muzik music|yaratik monster|kopru bridge|tuzak trap|top_say count_balls|slime slime|tabanca pistol|pompali shotgun|kovala chase|balta axe|kale castle|orman forest|odun wood|elf elf|buz ice|camur mud|mavi blue|beyaz white|kirmizi red|yesil green|asagi down|dur stop|ip rope|ada island|adalar islands|yine again|esneme squish|sapan slingshot|tek single|iki double|Sure Duration|sn sec|KARO TILEhedef_no|saldir attack|dusman_hizi enemy_velocity|_cikis _exit|_giris _enter|_devam _resume|_esyalar _items|cubugu_ciz draw_bar|vurul get_hit|dondur freeze|donuk frozen|dost friend|CanBileseni HealthComponent|HasarKutusu HitBox|esya_sec choose_item|hasar_ver_ve_ses_cal deal_damage_and_play_sound|hazir_can ready_health|iki_kat twice|kapi_acik door_open|kapiyi_ac open_door|menu_ac open_menu|mermi_olustur spawn_bullet|not_defteri notebook|Olaylar Events|oyun_bitti game_over|parla glow|renk1 color1|renk2 color2|Tabela Scoreboard|UcanAtesEdenDusman FlyingShootingEnemy|zipzip hop_twice|Arayuz UI|BOYUT CELL|baska other_func|bulundu found|buton button|karistir shuffle|kapi_kapali door_closed|tahmin estimate|izgara grid|FIYAT PRICE|bitis end|ucler triples|yumusat smooth|uyari warning|savas battle|ucan flying|dil lang'
      .split('|')
      .map(x => x.split(' ')),
  );
  const OZEL = {
    'butce': { 'istek': 'requested', 'en': 'width' },
    'grup': { 'puan': 'points', 'ad': 'enemy_name' },
    'arayuz': { 'maks': 'maximum' },
    'oda-kurye': { 'aranan': 'wanted', 'tur': 'trip', 'boy': 'trip_length', 'en': 'shortest', 'bul': 'find_tiles' },
    'oda-uzunsalon': { 'yon': 'dir' },
    'final': { 'gelen': 'received' },
    'oncelik': { 'boyut': 'count_left' },
    'izgara': { 'boyut': 'cell_width' },
    'sayma': { 'kalkan': 'kalkan', 'iksir': 'iksir', 'ok': 'ok' },
    'metin': { 'Yay': 'Yay', 'Can': 'Can', 'kat': 'floor_no' },
    'ayikla': { 'Can': 'Can' },
    'while': { 'kat': 'floor_no', 'tur': 'turn_no' },
    'ozyineleme': { 'kat': 'floor_no' },
    'boss-t': { 'tur': 'turn_no' },
    'dongu': { 'tur': 'turn_count' },
    'kabarcik': { 'tur': 'pass_no' },
    'yuru': { 'kare': 'frame' },
    'esneme': { 'kareler': 'frames' },
    'intfloat': { 'kare': 'frame' },
    'ikili': { 'alt': 'low', 'ust': 'high' },
    'oda-kat': { 'alt': 'low', 'ust': 'high' },
    'dash': { 'bas': 'press' },
    'yumusat': { 'son': 'end' },
    'oda-sayim': { 'sayi': 'count' },
    'oda-atla': { 'sayi': 'count' },
    'ganimet': { 'bos': 'misses' },
    'toplama': { 'gelen': 'received' },
    'bellek': { 'tutar': 'amount', 'yok': 'impossible' },
    'sinyal': { 'kayit': 'log_entries' },
    'oda-ikirobot': { 'yap': 'run_command' },
    'komut': { 'yap': 'execute', 'geri': 'revert', '_hucre': '_cell' },
    'oda-gerial': { 'geri': 'revert' },
    'lambda': { 'en': 'best_item' },
    'boss-b': { 'yer': 'pos_x', '_yer': '_pos_x' },
    'dalga': { '_sira': '_index' },
    'astar': { 'yeni': 'new_cost' },
    'durum': { 'yeni': 'new_state' },
  };
  const HIZ = ['ates', 'dusman', 'vurus', 'butce', 'final', 'boss-m'];
  const ad = (w, id, nokta) => {
    const o = OZEL[id];
    if (o && o[w]) return o[w];
    if (w === 'hiz' && nokta && HIZ.includes(id)) return 'velocity';
    return T.get(w) || w;
  };
  root.adCevir = (src, id) => {
    let on = '';
    if (id === 'durum') src = src.replace(/"cikis:/g, '"exit:').replace(/"giris:/g, '"enter:');
    if (id === 'kalitim') src = src.replace(/"Kılıç"/g, '"Sword"').replace(/"Ateş Kılıcı"/g, '"Fire Sword"');
    if (id === 'referans') src = src.replace(/"meşale"/g, '"torch"');
    return src.replace(
      /#[^\n]*|"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|[A-Za-z_]\w*|[\s\S]/g,
      (t, k) => {
        const o = on;
        on = t;
        if (t[0] === '#') return t;
        if (t[0] === '"' || t[0] === "'") {
          const m = /^(["'])([A-Za-z_]\w*)\1$/.exec(t);
          if (!m || (/\bprints?\($/.test(src.slice(Math.max(0, k - 8), k)) && src[k + t.length] === ')')) return t;
          return m[1] + ad(m[2], id, true) + m[1];
        }
        return /^[A-Za-z_]/.test(t) ? ad(t, id, o === '.') : t;
      },
    );
  };
  /* birleşen dersler: { eski: yeni }. Eski dersin kaydı yenisine geçer, kazanılan hiçbir şey geri alınmaz. İkinci kez çağrılınca yapacak işi kalmaz. */
  const TASI = { agirdusus: 'ziphis', lambda: 'filtre' };
  const UC =
    '\n\nfunc target_order(d: Array) -> Array:\n\treturn []\n\nfunc apply(value: int, effects: Array) -> int:\n\treturn value\n';
  root.dersTasi = P => {
    const d = o => (o && typeof o === 'object' && !Array.isArray(o) ? o : {}),
      g = d(P.g),
      kod = d(P.code),
      en = (a, b) => (a === undefined ? b : b === undefined ? a : Math.max(a, b)),
      bit = (a, b) => (a || 0) | (b || 0);
    const eskiVar = Object.keys(TASI).filter(e =>
      [
        P.done,
        P.code,
        P.hints,
        P.step,
        P.xs,
        P.yine,
        P.eski,
        P.bil,
        P.kiyas,
        P.extra,
        g.st,
        g.srs,
        g.ok,
        g.tries,
        g.sol,
        g.zor,
      ].some(o => d(o)[e] !== undefined || Object.keys(d(o)).some(k => k.startsWith(e + ':'))),
    );
    const ek =
      Object.keys(kod).includes('filtre') && typeof kod.filtre === 'string' && !/func target_order\b/.test(kod.filtre);
    /* yalnız ilk yarısı bitmiş ders bitmiş kalır, açılınca eklenen ilk adımdan başlar; o adımların XP'si yeniden verilmez */
    const ac = (id, adim, N) => {
      if (!d(P.done)[id]) return;
      P.yine = Object.assign({}, d(P.yine), { [id]: 1 });
      P.xs = Object.assign({}, d(P.xs), { [id]: N });
      P.step = Object.assign({}, d(P.step), { [id]: adim });
    };
    if (ek && !/func target_order\b/.test(typeof kod.lambda === 'string' ? kod.lambda : '')) ac('filtre', 1, 3);
    if (ek)
      kod.filtre =
        kod.filtre.trimEnd() +
        (typeof kod.lambda === 'string' && /func target_order\b/.test(kod.lambda)
          ? '\n\n' + kod.lambda.replace(/^extends[^\n]*\n+/, '')
          : UC);
    else if (typeof kod.lambda === 'string' && kod.filtre === undefined)
      kod.filtre =
        'extends Node\n\nfunc living_enemies(healths: Array) -> Array:\n\treturn []\n\nfunc double_value(list: Array) -> Array:\n\treturn []\n\n' +
        kod.lambda.replace(/^extends[^\n]*\n+/, '');
    if (typeof kod.agirdusus === 'string')
      kod.ziphis = kod.agirdusus; /* ağır düşüşün kodu zıplama hesabını zaten içeriyor */
    /* "Zıplamayı histen kur"u eski haliyle geçen kodda çarpan satırları yok */
    else if (typeof kod.ziphis === 'string' && !/\bmultiplier\b|MAX_FALL_SPEED/.test(kod.ziphis))
      kod.ziphis = kod.ziphis.replace(/^([ \t]*)velocity\.y \+= GRAVITY \* delta[ \t]*$/m, (m, t) => {
        ac('ziphis', 3, 6);
        return t + 'var multiplier = 1.0\n' + t + 'velocity.y += GRAVITY * multiplier * delta';
      });
    if (typeof d(g.ok).agirdusus === 'string') g.ok.ziphis = g.ok.agirdusus;
    for (const e of eskiVar) {
      const y = TASI[e];
      for (const [o, f] of [
        [P.done, (a, b) => (a === undefined ? b : b === undefined ? a : Math.min(a, b))],
        [P.bil, en],
        [g.st, bit],
        [P.kiyas, (a, b) => a || b],
        [g.zor, en],
        [g.tries, en],
        [g.sol, en],
      ])
        if (d(o)[e] !== undefined) o[y] = f(o[y], o[e]);
      if (Array.isArray(d(P.extra)[e]))
        P.extra[y] = [
          ...(Array.isArray(P.extra[y]) ? P.extra[y] : []),
          ...P.extra[e].map(x => Object.assign({}, x, { parent: y })),
        ];
      if (d(d(g.srs)[e]).t && !g.srs[y]) g.srs[y] = g.srs[e];
      if (e === 'agirdusus' && typeof d(P.step)[e] === 'number')
        P.step[y] = 3 + P.step[e]; /* ağır düşüşün üç adımı ziphis'in 4-6. adımı oldu */
      for (const o of [
        P.done,
        P.code,
        P.hints,
        P.step,
        P.xs,
        P.yine,
        P.eski,
        P.bil,
        P.kiyas,
        P.extra,
        g.st,
        g.srs,
        g.ok,
        g.tries,
        g.sol,
        g.zor,
      ])
        for (const k of Object.keys(d(o))) if (k === e || k.startsWith(e + ':')) delete o[k];
      if (g.daily && Array.isArray(g.daily.q) && g.daily.q.some(q => Array.isArray(q) && q[1] === e)) delete g.daily;
      if (P.last === e) P.last = y;
    }
    return P;
  };
  /* final 7 adımdan 13 adıma bölündü: biten adım sayısı ve ipucu yerleri yeni adımlara taşınır */
  const FB = [0, 2, 4, 5, 7, 9, 11, 13];
  const finalBol = P => {
    for (const o of [P.step, P.xs])
      if (o && typeof o.final === 'number') o.final = FB[Math.max(0, Math.min(7, Math.floor(o.final)))] || 0;
    if (P.hints) {
      const h = {};
      for (const k of Object.keys(P.hints))
        if (/^final:\d+$/.test(k)) {
          h['final:' + (FB[+k.slice(6)] || 0)] = P.hints[k];
          delete P.hints[k];
        }
      Object.assign(P.hints, h);
    }
    P.ad = 3;
    return P;
  };
  /* kayıttaki bütün kodları bir kez çevirir; ikinci kez çağrılınca dokunmaz */
  root.adGecir = P => {
    if (P.ad >= 3) return P;
    if (P.ad === 2) return finalBol(P);
    /* ikinci tur: ilk çeviride yanlış seçilmiş adlar */
    const IKI = {
      kosul: { degrees: 'grade' },
      dongu: { tile_list: 'squares' },
      sayma: { most: 'most_common' },
      sahneuret: { most: 'max_count', dead_one: 'dead_count' },
      arayuz: { open_list: 'is_open' },
      ganimet: { shot_timer: 'roll' },
      dusman: { TURN: 'RETURN', TURN_SPEED: 'RETURN_SPEED' },
      final: { TURN: 'RETURN', TURN_SPEED: 'RETURN_SPEED' },
      'oda-merdiven': { digit: 'climb_step' },
      'oda-supurge': { fix_heap: 'sweep_row' },
    };
    const iki = (src, id) => {
      const m = IKI[id];
      if (id === 'erken') src = src.replace(/"olu"/g, '"dead"').replace(/"mermi yok"/g, '"no_ammo"');
      return m ? src.replace(/\b[A-Za-z_]\w*\b/g, w => (Object.hasOwn(m, w) ? m[w] : w)) : src;
    };
    /* ek alıştırmaların (x…) testleri kendi adlarını kullanır, onlara dokunulmaz */
    for (const o of [P.code, P.eski, P.g && P.g.ok])
      for (const id in o || {})
        if (typeof o[id] === 'string' && !/^x[0-9a-z]{7,}$/.test(id))
          o[id] = iki(P.ad ? o[id] : root.adCevir(o[id], id), id);
    return finalBol(P);
  };
})(typeof window !== 'undefined' ? window : globalThis);
