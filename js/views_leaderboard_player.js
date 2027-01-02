/* ============================================================================
   Dota 2 Midway of Madness — #/leaderboard & #/player Views
   dota2midway.site · js/views_leaderboard_player.js
   ============================================================================ */
(function () {
  'use strict';

  // Exact Dota 2 + Midway numeric item ID -> item key map (from VPK / maps.js)
  const NUMERIC_ITEM_ID_MAP = {"1":"item_blink","2":"item_blades_of_attack","3":"item_broadsword","4":"item_chainmail","5":"item_claymore","6":"item_helm_of_iron_will","7":"item_javelin","8":"item_mithril_hammer","9":"item_platemail","10":"item_quarterstaff","11":"item_quelling_blade","12":"item_ring_of_protection","13":"item_gauntlets","14":"item_slippers","15":"item_mantle","16":"item_branches","17":"item_belt_of_strength","18":"item_boots_of_elves","19":"item_robe","20":"item_circlet","21":"item_ogre_axe","22":"item_blade_of_alacrity","23":"item_staff_of_wizardry","24":"item_ultimate_orb","25":"item_gloves","26":"item_lifesteal","27":"item_ring_of_regen","28":"item_sobi_mask","29":"item_boots","30":"item_gem","31":"item_cloak","32":"item_talisman_of_evasion","33":"item_cheese","34":"item_magic_stick","36":"item_magic_wand","37":"item_ghost","38":"item_clarity","39":"item_flask","40":"item_dust","41":"item_bottle","42":"item_ward_observer","43":"item_ward_sentry","44":"item_tango","45":"item_courier","46":"item_tpscroll","48":"item_travel_boots","50":"item_phase_boots","51":"item_demon_edge","52":"item_eagle","53":"item_reaver","54":"item_relic","55":"item_hyperstone","56":"item_ring_of_health","57":"item_void_stone","58":"item_mystic_staff","59":"item_energy_booster","60":"item_point_booster","61":"item_vitality_booster","63":"item_power_treads","65":"item_hand_of_midas","67":"item_oblivion_staff","69":"item_pers","71":"item_poor_mans_shield","73":"item_bracer","75":"item_wraith_band","77":"item_null_talisman","79":"item_mekansm","81":"item_vladmir","86":"item_buckler","88":"item_ring_of_basilius","90":"item_pipe","92":"item_urn_of_shadows","94":"item_headdress","96":"item_sheepstick","98":"item_orchid","100":"item_cyclone","102":"item_force_staff","104":"item_dagon","106":"item_necronomicon","108":"item_ultimate_scepter","110":"item_refresher","112":"item_assault","114":"item_heart","116":"item_black_king_bar","117":"item_aegis","119":"item_shivas_guard","121":"item_bloodstone","123":"item_sphere","125":"item_vanguard","127":"item_blade_mail","129":"item_soul_booster","131":"item_hood_of_defiance","133":"item_rapier","135":"item_monkey_king_bar","137":"item_radiance","139":"item_butterfly","141":"item_greater_crit","143":"item_basher","145":"item_bfury","147":"item_manta","149":"item_lesser_crit","151":"item_armlet","152":"item_invis_sword","154":"item_sange_and_yasha","156":"item_satanic","158":"item_mjollnir","160":"item_skadi","162":"item_sange","164":"item_helm_of_the_dominator","166":"item_maelstrom","168":"item_desolator","170":"item_yasha","172":"item_mask_of_madness","174":"item_diffusal_blade","176":"item_ethereal_blade","178":"item_soul_ring","180":"item_arcane_boots","181":"item_orb_of_venom","182":"item_stout_shield","185":"item_ancient_janggo","187":"item_medallion_of_courage","188":"item_smoke_of_deceit","190":"item_veil_of_discord","193":"item_necronomicon_2","194":"item_necronomicon_3","196":"item_diffusal_blade_2","201":"item_dagon_2","202":"item_dagon_3","203":"item_dagon_4","204":"item_dagon_5","206":"item_rod_of_atos","208":"item_abyssal_blade","210":"item_heavens_halberd","212":"item_ring_of_aquila","214":"item_tranquil_boots","215":"item_shadow_amulet","216":"item_enchanted_mango","218":"item_ward_dispenser","220":"item_travel_boots_2","223":"item_meteor_hammer","225":"item_nullifier","226":"item_lotus_orb","229":"item_solar_crest","231":"item_guardian_greaves","232":"item_aether_lens","235":"item_octarine_core","236":"item_dragon_lance","237":"item_faerie_fire","239":"item_iron_talon","240":"item_blight_stone","241":"item_tango_single","242":"item_crimson_guard","244":"item_wind_lace","247":"item_moon_shard","249":"item_silver_edge","250":"item_bloodthorn","252":"item_echo_sabre","254":"item_glimmer_cape","256":"item_aeon_disk","257":"item_tome_of_knowledge","259":"item_kaya","260":"item_refresher_shard","261":"item_crown","263":"item_hurricane_pike","265":"item_infused_raindrop","267":"item_spirit_vessel","269":"item_holy_locket","271":"item_ultimate_scepter_2","273":"item_kaya_and_sange","276":"item_combo_breaker","277":"item_yasha_and_kaya","279":"item_ring_of_tarrasque","286":"item_flying_courier","287":"item_keen_optic","288":"item_grove_bow","289":"item_quickening_charm","290":"item_philosophers_stone","291":"item_force_boots","292":"item_stygian_desolator","293":"item_phoenix_ash","294":"item_seer_stone","295":"item_greater_mango","297":"item_vampire_fangs","298":"item_craggy_coat","299":"item_greater_faerie_fire","300":"item_timeless_relic","301":"item_mirror_shield","302":"item_elixer","304":"item_ironwood_tree","305":"item_royal_jelly","306":"item_pupils_gift","307":"item_tome_of_aghanim","308":"item_repair_kit","309":"item_mind_breaker","310":"item_third_eye","311":"item_spell_prism","312":"item_horizon","313":"item_fusion_rune","325":"item_princes_knife","326":"item_spider_legs","327":"item_helm_of_the_undying","328":"item_mango_tree","330":"item_witless_shako","331":"item_vambrace","334":"item_imp_claw","335":"item_flicker","336":"item_spy_gadget","349":"item_arcane_ring","354":"item_ocean_heart","355":"item_broom_handle","356":"item_trusty_shovel","357":"item_nether_shawl","358":"item_dragon_scale","359":"item_essence_ring","360":"item_clumsy_net","361":"item_enchanted_quiver","362":"item_ninja_gear","363":"item_illusionsts_cape","364":"item_havoc_hammer","365":"item_panic_button","366":"item_apex","367":"item_ballista","368":"item_woodland_striders","369":"item_trident","370":"item_demonicon","371":"item_fallen_sky","372":"item_pirate_hat","373":"item_dimensional_doorway","374":"item_ex_machina","375":"item_faded_broach","376":"item_paladin_sword","377":"item_minotaur_horn","378":"item_orb_of_destruction","379":"item_the_leveller","381":"item_titan_sliver","473":"item_voodoo_mask","485":"item_blitz_knuckles","534":"item_witch_blade","565":"item_chipped_vest","566":"item_wizard_glass","569":"item_orb_of_corrosion","570":"item_gloves_of_travel","571":"item_trickster_cloak","573":"item_elven_tunic","574":"item_cloak_of_flames","575":"item_venom_gland","576":"item_gladiator_helm","577":"item_possessed_mask","578":"item_ancient_perseverance","582":"item_oakheart","585":"item_stormcrafter","588":"item_overflowing_elixir","589":"item_mysterious_hat","593":"item_fluffy_hat","596":"item_falcon_blade","598":"item_mage_slayer","600":"item_overwhelming_blink","603":"item_swift_blink","604":"item_arcane_blink","609":"item_aghanims_shard","610":"item_wind_waker","635":"item_helm_of_the_overlord","637":"item_star_mace","638":"item_penta_edged_sword","655":"item_grandmasters_glaive","674":"item_warhammer","675":"item_psychic_headband","676":"item_ceremonial_robe","677":"item_book_of_shadows","678":"item_giants_ring","679":"item_vengeances_shadow","680":"item_bullwhip","686":"item_quicksilver_amulet","692":"item_eternal_shroud","725":"item_aghanims_shard_roshan","727":"item_ultimate_scepter_roshan","731":"item_satchel","824":"item_assassins_dagger","825":"item_ascetic_cap","826":"item_sample_picker","827":"item_icarus_wings","828":"item_misericorde","829":"item_force_field","834":"item_black_powder_bag","835":"item_paintball","836":"item_light_robes","837":"item_heavy_blade","838":"item_unstable_wand","839":"item_fortitude_ring","840":"item_pogo_stick","849":"item_mechanical_arm","908":"item_wraith_pact","911":"item_revenants_brooch","931":"item_boots_of_bearing","938":"item_slime_vial","939":"item_harpoon","940":"item_wand_of_the_brine","945":"item_seeds_of_serenity","946":"item_lance_of_pursuit","947":"item_occult_bracelet","948":"item_tome_of_omniscience","949":"item_ogre_seal_totem","950":"item_defiant_shell","968":"item_arcane_scout","969":"item_barricade","990":"item_eye_of_the_vizier","998":"item_manacles_of_power","1000":"item_bottomless_chalice","1017":"item_wand_of_sanctitude","1021":"item_river_painter","1022":"item_river_painter2","1023":"item_river_painter3","1024":"item_river_painter4","1025":"item_river_painter5","1026":"item_river_painter6","1027":"item_river_painter7","1028":"item_mutation_tombstone","1029":"item_super_blink","1030":"item_pocket_tower","1032":"item_pocket_roshan","1076":"item_specialists_array","1077":"item_dagger_of_ristul","1090":"item_muertas_gun","1091":"item_samurai_tabi","1093":"item_hermes_sandals","1095":"item_lunar_crest","1097":"item_disperser","1100":"item_witches_switch","1107":"item_phylactery","1122":"item_diadem","1123":"item_blood_grenade","1124":"item_spark_of_courage","1125":"item_cornucopia","1128":"item_pavise","1154":"item_royale_with_cheese","1156":"item_ancient_guardian","1157":"item_safety_bubble","1158":"item_whisper_of_the_dread","1159":"item_nemesis_curse","1160":"item_avianas_feather","1161":"item_unwavering_condition","1162":"item_halo","1164":"item_aetherial_halo","1167":"item_light_collector","1168":"item_rattlecage","1440":"item_black_grimoire","1441":"item_grisgris","1466":"item_gungir","1487":"item_claddish_spyglass","1575":"item_orb_of_frost","1576":"item_enhancement_vast","1577":"item_enhancement_quickened","1578":"item_cursed_circlet","1579":"item_ogre_heart","1580":"item_neutral_tabi","1581":"item_enhancement_audacious","1582":"item_hellbear_totem","1583":"item_enhancement_mystical","1584":"item_enhancement_alert","1585":"item_enhancement_brawny","1586":"item_enhancement_tough","1587":"item_enhancement_feverish","1588":"item_enhancement_fleetfooted","1589":"item_enhancement_crude","1590":"item_enhancement_boundless","1591":"item_enhancement_wise","1592":"item_enhancement_timeless","1593":"item_enhancement_greedy","1594":"item_enhancement_vampiric","1595":"item_enhancement_keen_eyed","1596":"item_enhancement_evolved","1597":"item_enhancement_titanic","1598":"item_unrelenting_eye","1599":"item_mana_draught","1802":"item_tiara_of_selemene","1806":"item_devastator","1847":"item_splintmail","1848":"item_shawl","1849":"item_wizard_hat","1854":"item_consecrated_wraps","1856":"item_crellas_crozier","1858":"item_hydras_breath","1872":"item_chasm_stone","1944":"item_ristuls_devotion","1946":"item_starforge","1953":"item_berserkers_sabatons","1955":"item_caduceus","13380":"item_dark_carnival_socket_tool_cleanse","12246":"item_dc_scurry_tome","12248":"item_dc_mistwoods_striders","12250":"item_dc_divine_regalia","12251":"item_dc_divine_regalia_broken","12253":"item_dc_stygian_desolator","12254":"item_dc_press_the_attack_tome","12256":"item_dc_pyrebrand","12257":"item_dc_overwhelming_odds_tome","12259":"item_dc_bronze_legion_gauntlets","12260":"item_dc_moment_of_courage_tome","12262":"item_dc_crusaders_sabatons","12264":"item_dc_conjurers_catalyst","13244":"item_dc_trident","12265":"item_dc_acorn_shot_tome","12267":"item_dc_bandits_arbalest","12268":"item_dc_sharpshooter_tome","12270":"item_dc_tomokan_ballista","12271":"item_dc_bushwhack_tome","12273":"item_dc_ironwood_tree","12274":"item_dc_sticky_bomb_tome","12276":"item_dc_cluster_bomb","12277":"item_dc_reactive_tazer_tome","12279":"item_dc_tesla_coil","12282":"item_dc_explosive_spring","12283":"item_dc_proximity_mine_tome","12285":"item_dc_demolitionists_boots","12286":"item_dc_revenants_tome","12288":"item_dc_ofrenda","12289":"item_oblivions_locket","12290":"item_precious_egg","12291":"item_longclaws_amulet","12292":"item_bear_cloak","12293":"item_winter_embrace","12294":"item_creed_of_omniscience","12295":"item_paw_of_lucius","12296":"item_bogduggs_baldric","12299":"item_dc_paladin_sword","12301":"item_dc_fairy_trinket","12303":"item_dc_quickening_charm","12305":"item_dc_spell_prism","12307":"item_dc_timeless_relic","12309":"item_pelt_of_the_old_wolf","12311":"item_dc_elven_tunic","12312":"item_ice_dragon_maw","12313":"item_ambient_sorcery","12314":"item_sign_of_the_arachnid","12315":"item_preserved_skull","12316":"item_gravel_foot","12317":"item_bogduggs_cudgel","12318":"item_stony_coat","12319":"item_bogduggs_lucky_femur","12320":"item_stonework_pendant","12322":"item_watchers_gaze","12323":"item_guardian_shell","12326":"item_treads_of_ermacor","12328":"item_dc_vambrace","13450":"item_dc_apex","13452":"item_dc_arcanists_armor","13454":"item_dc_vindicators_axe","12330":"item_slippers_of_the_abyss","12331":"item_glimmerdark_shield","12332":"item_carapace_of_qaldin","12333":"item_dc_ogre_seal_totem","12335":"item_necronomicon_4","12338":"item_dc_imp_claw","12340":"item_dc_penta_edged_sword","12342":"item_dc_trickster_cloak","12344":"item_dc_havoc_hammer","12346":"item_dc_keen_optic","12348":"item_dc_telescope","12350":"item_dc_grove_bow","12352":"item_dc_enchanted_quiver","12354":"item_dc_ballista","12356":"item_dc_giants_ring","13501":"item_dc_aghanim_scepter","13502":"item_dc_mango_tree","13503":"item_dc_repair_kit","12657":"item_dc_minotaur_horn","12709":"item_dc_force_boots","12852":"item_dc_tranquil_boots","12854":"item_dc_boots_of_bearing","12724":"item_dc_khanda","12761":"item_dc_princes_knife","13404":"item_dc_devils_will","13456":"item_dc_vermillion_robe","12357":"item_dc_unknown_antique","12358":"item_dark_carnival_relic_eldwurms_heart","12359":"item_dark_carnival_relic_oyo_malt_draught","12360":"item_dark_carnival_relic_moon_glaive","12361":"item_dark_carnival_relic_strygwyrs_tooth","12362":"item_dark_carnival_relic_tether","12363":"item_dark_carnival_relic_gummy_vitamin","12364":"item_dark_carnival_relic_aggrons_lucky_tibia","12365":"item_dark_carnival_relic_side_gunner","12366":"item_dark_carnival_relic_clasureme_cloak","12367":"item_dark_carnival_relic_gorgons_gem","12368":"item_dark_carnival_relic_spectral_prowlers","12369":"item_dark_carnival_relic_stormcrafters_armor","12370":"item_dark_carnival_relic_trample_hooves","12371":"item_dark_carnival_relic_gatling_core","12372":"item_dark_carnival_relic_monkeys_paw","12373":"item_dark_carnival_relic_chaotic_sacrifice","12374":"item_dark_carnival_relic_goblins_greed","12375":"item_dark_carnival_relic_admirals_cutlass","12376":"item_dark_carnival_relic_wild_raptors","12377":"item_dark_carnival_relic_holy_persuasion","12378":"item_dark_carnival_relic_overload","12380":"item_dark_carnival_relic_mark","12381":"item_dark_carnival_relic_healing_hammer","12382":"item_dark_carnival_relic_tailwind","12383":"item_dark_carnival_relic_kazurai_katana","12384":"item_dark_carnival_relic_frostbite_skull","12385":"item_dark_carnival_relic_veil_of_avernus","12386":"item_dark_carnival_relic_nishai_totem","12387":"item_dark_carnival_relic_old_pebble","12388":"item_dark_carnival_relic_supernova","12389":"item_dark_carnival_relic_shopkeepers_favor","12390":"item_dark_carnival_relic_dark_rift_scythe","12391":"item_dark_carnival_relic_jaw_of_the_vile","12392":"item_dark_carnival_relic_tag_team","12393":"item_dark_carnival_relic_purification","12394":"item_dark_carnival_relic_arcane_bolt","12395":"item_dark_carnival_relic_lightning_hands","12396":"item_dark_carnival_relic_berserkers_blood","12397":"item_dark_carnival_relic_blade_dance","12398":"item_dark_carnival_relic_bone_guard","12399":"item_dark_carnival_relic_seed_repeater","12400":"item_dark_carnival_relic_sea_legs","12401":"item_dark_carnival_relic_captains_wheel","12402":"item_dark_carnival_relic_claddish_cutlass","12403":"item_dark_carnival_relic_tiny_boat","12404":"item_dark_carnival_relic_bandits_net","12405":"item_dark_carnival_relic_conifer_caltrops","12406":"item_dark_carnival_relic_squirrel_scope","12407":"item_dark_carnival_relic_frosty_locket","12408":"item_dark_carnival_relic_miniature_igloo","12409":"item_dark_carnival_relic_pyrebrand","12410":"item_dark_carnival_relic_bronze_legion_emblem","12411":"item_dark_carnival_relic_stonehall_gauntlet","12412":"item_dark_carnival_relic_chilling_cane","12413":"item_dark_carnival_relic_commanders_warhorn","12414":"item_dark_carnival_relic_arctic_coat","12415":"item_dark_carnival_relic_counter_helix","12416":"item_dark_carnival_relic_sun_beam","12417":"item_dark_carnival_relic_caustic_finale","12418":"item_dark_carnival_relic_runic_infusion","12419":"item_dark_carnival_relic_curiosity","12420":"item_dark_carnival_relic_kraken_shell","12421":"item_dark_carnival_relic_bristleback","12423":"item_dark_carnival_relic_proximity_mine","12424":"item_dark_carnival_relic_deploy_turrets","12425":"item_dark_carnival_relic_damathryx_belt","12426":"item_dark_carnival_relic_quantum_knuckles","12427":"item_dark_carnival_relic_ishkafels_kaleidoscope","12428":"item_dark_carnival_relic_pocket_mirror","12429":"item_dark_carnival_relic_rocket_rig","12430":"item_dark_carnival_relic_aviators_radio","12431":"item_dark_carnival_relic_napalm_array","12432":"item_dark_carnival_relic_wingmans_badge","12433":"item_dark_carnival_relic_dancing_dragon","12434":"item_dark_carnival_relic_brightest_core","12435":"item_dark_carnival_relic_smoldering_soul","12436":"item_dark_carnival_relic_splintered_bolt","12438":"item_dark_carnival_relic_adepts_talon","12439":"item_dark_carnival_relic_lifeline_chain","12440":"item_dark_carnival_relic_kraws_old_faithful","12441":"item_dark_carnival_relic_resonant_uchigatana","12442":"item_dark_carnival_relic_shadowhawks_charm","12443":"item_dark_carnival_relic_warped_saw","12444":"item_dark_carnival_relic_barbed_plate","12437":"item_dark_carnival_relic_whirlwind_rig","13054":"item_dark_carnival_relic_revenant_charm","13056":"item_dark_carnival_relic_deadeye_flintlocks","13058":"item_dark_carnival_relic_restless_round","13060":"item_dark_carnival_relic_veilwalkers_shroud","13062":"item_dark_carnival_relic_medic_spring","13064":"item_dark_carnival_relic_spare_coil","13066":"item_dark_carnival_relic_cluster_charge","13068":"item_dark_carnival_relic_bombastic_ordnance","13072":"item_dark_carnival_relic_drum_magazine","13074":"item_dark_carnival_relic_sawed_off_barrel","13077":"item_dark_carnival_relic_training_scope","13079":"item_dark_carnival_relic_flak_bombs","13083":"item_dark_carnival_relic_spread_shooter","13084":"item_dark_carnival_relic_sugarsnaps","13085":"item_dark_carnival_relic_autocannon","13086":"item_dark_carnival_relic_dragon_shells","13091":"item_dark_carnival_relic_dimensional_blade","13093":"item_dark_carnival_relic_rift_aid_kit","13095":"item_dark_carnival_relic_reverberating_gloves","13097":"item_dark_carnival_relic_aether_echoes","13099":"item_dark_carnival_relic_bottomless_gullet","13101":"item_dark_carnival_relic_frogling_flippers","13103":"item_dark_carnival_relic_swan_song_score","13105":"item_dark_carnival_relic_stomping_metronome","12512":"item_dark_carnival_relic_starcallers_sight","12692":"item_dark_carnival_relic_moonlit_fletching","12693":"item_dark_carnival_relic_moonstrider_saddle","12694":"item_dark_carnival_relic_sunburst_quiver","12841":"item_dark_carnival_relic_miasma_fang","12842":"item_dark_carnival_relic_serpent_locket","12843":"item_dark_carnival_relic_nesting_urn","12844":"item_dark_carnival_relic_spiteblood_gland","13114":"item_dark_carnival_relic_trick_hatchets","13115":"item_dark_carnival_relic_berserkers_kit","13116":"item_dark_carnival_relic_rage_band","13120":"item_dark_carnival_relic_hypnotic_salts","13122":"item_dark_carnival_relic_raging_rotor","13019":"item_dark_carnival_relic_red_mist_war_drum","13020":"item_dark_carnival_relic_executioners_whetstone","13033":"item_dark_carnival_relic_bloody_stew","12513":"item_dark_carnival_relic_fatal_bonds","12859":"item_dark_carnival_relic_wisp_spirits","12861":"item_dark_carnival_relic_juxtapose","12868":"item_dark_carnival_relic_riftshadow_crystal","12869":"item_dark_carnival_relic_unicycle","13154":"item_dark_carnival_relic_shukuchi","13178":"item_dark_carnival_relic_whirling_death","13014":"item_dark_carnival_relic_healing_ward","13015":"item_dark_carnival_relic_shadow_wave","13016":"item_dark_carnival_relic_death_ward","13017":"item_dark_carnival_relic_froglings","13018":"item_dark_carnival_relic_fire_remnant","13127":"item_dark_carnival_relic_porters_gauntlets","13128":"item_dark_carnival_relic_springstep_boots","13129":"item_dark_carnival_relic_royal_escort_sash","13174":"item_dark_carnival_relic_tempest_wraps","12105":"item_dark_carnival_relic_flux_repulsor","13167":"item_dark_carnival_relic_double_bubble","13172":"item_dark_carnival_relic_blastfire_wraith","13173":"item_dark_carnival_relic_attunement_core","13037":"item_dark_carnival_relic_dezun_charm","13038":"item_dark_carnival_relic_gravediggers_cloak","13039":"item_dark_carnival_relic_hexbloom_orchid","13040":"item_dark_carnival_relic_nothl_sigil","13041":"item_dark_carnival_relic_frenzied_whistle","13042":"item_dark_carnival_relic_imperators_regalia","13043":"item_dark_carnival_relic_heavy_dice","13044":"item_dark_carnival_relic_planeshifting_gauntlets","13204":"item_dark_carnival_relic_rampage_paws","13205":"item_dark_carnival_relic_bear_scouts_sash","13206":"item_dark_carnival_relic_dirty_claws","13207":"item_dark_carnival_relic_sharp_shredders","13187":"item_dark_carnival_relic_frostbound_compass","13188":"item_dark_carnival_relic_resounding_gong","13218":"item_dark_carnival_relic_emberfall_gauntlets","13233":"item_dark_carnival_relic_meteoric_lodestone","13239":"item_dark_carnival_relic_solar_mirror","13273":"item_dark_carnival_relic_wheel_of_fortune","13274":"item_dark_carnival_relic_fatespinners_threads","13275":"item_dark_carnival_relic_pyromancers_flint","13276":"item_dark_carnival_relic_false_prophets_manuscripts","12784":"item_dark_carnival_relic_celestial_saddle","12919":"item_dark_carnival_relic_sanctified_shroud","12920":"item_dark_carnival_relic_prayer_beads","12923":"item_dark_carnival_relic_wizards_staff","13342":"item_dark_carnival_relic_sunbreeze_twine","13343":"item_dark_carnival_relic_behemoths_sinew","13344":"item_dark_carnival_relic_bladed_fletchettes","13345":"item_dark_carnival_relic_scattering_prism","13358":"item_dark_carnival_relic_boomstick","13359":"item_dark_carnival_relic_total_rebuke","13360":"item_dark_carnival_relic_legion_standard","13361":"item_dark_carnival_relic_colosseum","13417":"item_dark_carnival_relic_gleaming_hammer","13439":"item_dark_carnival_relic_sunward_armor","13443":"item_dark_carnival_relic_pulsar_explosion","13444":"item_dark_carnival_relic_solar_battery","13486":"item_dark_carnival_relic_bloated_bilesac","13487":"item_dark_carnival_relic_fertile_wraps","13488":"item_dark_carnival_relic_curse_whistle","13489":"item_dark_carnival_relic_engorgers_orb","12873":"item_dark_carnival_affix_item_stat_bonus","12874":"item_dark_carnival_affix_item_active_bonus","12875":"item_dark_carnival_affix_item_extra_charge","12876":"item_dark_carnival_affix_support_adjacent","12877":"item_dark_carnival_affix_support_all","12878":"item_dark_carnival_affix_support_ability_hoodwink_acorn_shot"};

  const MIN_MIDWAY_MATCH_ID = 9000000000;

  // Curated Verified World Record Benchmarks (D25 / D24 / D23 / D22)
  const CURATED_BENCHMARKS = [
    {
      id: 'bench-d25-mrmidi',
      match_id: '9138980000',
      isCurated: true,
      isLive: false,
      parsed: true,
      radiantWin: true,
      difficulty: 25,
      estTier: '',
      diffLabel: '难 25',
      boss: '科里奥克奇（木偶王）',
      clearTimeSec: 2417,
      clearTimeStr: '40:17',
      bossTimeSec: 109,
      bossTimeStr: '1分49秒',
      totalDmgM: 7.55,
      totalBossDmg: 1668956,
      totalHealing: 297321,
      totalDeaths: 39,
      author: 'MrMidi 车队',
      title: 'EZ 25 · 军团养攻 + 暗牧无缝薄葬流',
      source: '世界纪录基准（jrdota / midwaymadness 同步核验）',
      matchId: '世界纪录基准 · D25',
      date: '2026-12-12',
      tags: ['世界纪录基准', '军团871层攻', '1分49秒秒Boss'],
      summary: '军团大招给全队共享 405~871 层永久攻击力，老奶奶散射铁手+怪蛇之息清杂占全队 68.4% 伤害并狂扒护甲，暗牧堆 -45% CDR 实现 9.9s CD 薄葬保命+编织减甲，玛西吃满攻击力靠护卫 930 盾+怒拳破 1 分 49 秒融化难 25 木偶王。',
      squad: [
        {
          slug: 'marci', name: 'MrMidi (玛西)', role: 'Boss核弹 + 团队大盾', isAuthor: true, level: 30,
          totalDmg: '1,523,880 (20.2%)', bossDmg: '810,725 (48.6%)', healing: '71,985', kd: '535 / 9',
          rawDmg: 1523880, rawBossDmg: 810725, rawHealing: 71985, deaths: 9, last_hits: 535, scepter: true, shard: true,
          souvenirs: ['item_dark_carnival_relic_royal_escort_sash'],
          items: ['item_ultimate_scepter', 'item_echo_sabre', 'item_treads_of_ermacor', 'item_dc_spell_prism', 'item_greater_crit'],
          augments: '护卫 Lv.4 (8强化: 930共享盾 / 54%吸血 / 14.4s CD全覆盖) · 怒拳破 Lv.3 (11连拳) · 军团大招 405 层攻',
        },
        {
          slug: 'snapfire', name: '老奶奶主C', role: '清杂王 + 破甲炮台', level: 30,
          totalDmg: '5,168,355 (68.4%)', bossDmg: '508,891 (30.5%)', healing: '85,212', kd: '3,492 / 8',
          rawDmg: 5168355, rawBossDmg: 508891, rawHealing: 85212, deaths: 8, last_hits: 3492,
          souvenirs: ['item_dark_carnival_relic_spread_shooter'],
          items: ['item_hydras_breath', 'item_treads_of_ermacor', 'item_mjollnir', 'item_satanic', 'item_veil_of_discord'],
          augments: '霹雳铁手 Lv.11 (11发连射 / 每发-1甲 / 8.2s CD) · 散射铁手 +3 额外目标 · 军团大招 428 层攻',
        },
        {
          slug: 'legion_commander', name: '军团发动机', role: '全队养攻发动机', level: 30,
          totalDmg: '530,015 (7.0%)', bossDmg: '284,443 (17.0%)', healing: '48,957', kd: '397 / 11',
          rawDmg: 530015, rawBossDmg: 284443, rawHealing: 48957, deaths: 11, last_hits: 397,
          souvenirs: ['item_dark_carnival_relic_blade_dance', 'item_dark_carnival_relic_shopkeepers_favor'],
          items: ['item_treads_of_ermacor', 'item_desolator', 'item_satanic', 'item_butterfly', 'item_greater_crit'],
          augments: '角斗士集结 Lv.3 (23.8s CD / 单次上限+36永久攻) · 累计叠加 871 层永久攻击力',
        },
        {
          slug: 'dazzle', name: '暗牧保核', role: '无缝薄葬 + 编织破甲', level: 30,
          totalDmg: '331,648 (4.4%)', bossDmg: '64,897 (3.9%)', healing: '91,167', kd: '274 / 11',
          rawDmg: 331648, rawBossDmg: 64897, rawHealing: 91167, deaths: 11, last_hits: 274, scepter: true,
          souvenirs: ['item_dark_carnival_relic_dezun_charm', 'item_dark_carnival_relic_froglings'],
          items: ['item_starforge', 'item_dc_spell_prism', 'item_ultimate_scepter', 'item_dc_trident'],
          augments: '薄葬 Lv.9 (-45% CDR: 9.9s CD / 6.3s持续) · 暗影波 3.85s CD · 编织减甲+德尊盾',
        },
      ],
    },
    {
      id: 'bench-d24-mrmidi',
      match_id: '9138830000',
      isCurated: true,
      isLive: false,
      parsed: true,
      radiantWin: true,
      difficulty: 24,
      estTier: '',
      diffLabel: '难 24',
      boss: '科里奥克奇（木偶王）',
      clearTimeSec: 2520,
      clearTimeStr: '42:00',
      bossTimeSec: 62,
      bossTimeStr: '1分02秒',
      totalDmgM: 5.93,
      totalBossDmg: 1543313,
      totalHealing: 305996,
      totalDeaths: 37,
      author: 'MrMidi 车队',
      title: 'EZ 24 · 军团 1,779 层核爆平推',
      source: '世界纪录基准（jrdota / midwaymadness 核验）',
      matchId: '世界纪录基准 · D24',
      date: '2026-12-12',
      tags: ['世界纪录基准', '军团1779层攻', '1分02秒秒Boss'],
      summary: '军团拿幸运胫骨+12条大招强化叠出夸张的 1,779 层攻击力（3位队友每人白嫖 857~908 层攻！），玛西带狂战士护足+极+大炮，老奶奶怪蛇之息，1 分 02 秒蒸发难 24 木偶王。',
      squad: [
        {
          slug: 'marci', name: 'MrMidi (玛西)', role: 'Boss核弹输出', isAuthor: true, level: 30,
          totalDmg: '2,029,097 (34.2%)', bossDmg: '695,405 (45.1%)', healing: '105,858', kd: '808 / 7',
          rawDmg: 2029097, rawBossDmg: 695405, rawHealing: 105858, deaths: 7, last_hits: 808, scepter: true,
          souvenirs: ['item_dark_carnival_relic_tempest_wraps', 'item_dark_carnival_relic_royal_escort_sash'],
          items: ['item_ultimate_scepter', 'item_dc_spell_prism', 'item_berserkers_sabatons', 'item_dc_apex', 'item_greater_crit'],
          augments: '怒拳破 Lv.4 · 护卫 Lv.4 · 军团大招 908 层永久攻击力',
        },
        {
          slug: 'snapfire', name: '老奶奶炮台', role: '清杂 + 副核破甲', level: 30,
          totalDmg: '2,209,222 (37.3%)', bossDmg: '575,806 (37.3%)', healing: '33,945', kd: '1,457 / 8',
          rawDmg: 2209222, rawBossDmg: 575806, rawHealing: 33945, deaths: 8, last_hits: 1457,
          souvenirs: ['item_dark_carnival_relic_moon_glaive', 'item_dark_carnival_relic_goblins_greed'],
          items: ['item_hydras_breath', 'item_necronomicon_3', 'item_dc_vambrace', 'item_greater_crit', 'item_dc_trickster_cloak'],
          augments: '霹雳铁手 Lv.12 (6.63s CD / 12发连射) · 军团大招 873 层攻',
        },
        {
          slug: 'legion_commander', name: '1779层军团', role: '超级养攻发动机', level: 30,
          totalDmg: '939,791 (15.9%)', bossDmg: '202,972 (13.2%)', healing: '99,278', kd: '877 / 8',
          rawDmg: 939791, rawBossDmg: 202972, rawHealing: 99278, deaths: 8, last_hits: 877,
          souvenirs: ['item_dark_carnival_relic_aggrons_lucky_tibia'],
          items: ['item_treads_of_ermacor', 'item_greater_crit', 'item_echo_sabre', 'item_satanic', 'item_dc_spell_prism', 'item_vladmir'],
          augments: '角斗士集结 Lv.6 (12强化, -30% CDR) · 幸运胫骨刷新大招 · 累计 1,779 层攻',
        },
        {
          slug: 'dazzle', name: '暗牧编织', role: '暗影波奶 + 编织破甲', level: 30,
          totalDmg: '749,379 (12.6%)', bossDmg: '69,130 (4.5%)', healing: '66,915', kd: '736 / 14',
          rawDmg: 749379, rawBossDmg: 69130, rawHealing: 66915, deaths: 14, last_hits: 736, scepter: true,
          souvenirs: ['item_dark_carnival_relic_fatal_bonds'],
          items: ['item_dc_spell_prism', 'item_watchers_gaze', 'item_ultimate_scepter', 'item_greater_crit'],
          augments: '暗影波 Lv.6 (3.3s CD / 12目标) · 编织 (+1.5甲/层) · 军团大招 857 层攻',
        },
      ],
    },
    {
      id: 'bench-d23-speed',
      match_id: '9138730000',
      isCurated: true,
      isLive: false,
      parsed: true,
      radiantWin: true,
      difficulty: 23,
      estTier: '',
      diffLabel: '难 23',
      boss: '科里奥克奇（木偶王）',
      clearTimeSec: 2282,
      clearTimeStr: '38:02',
      bossTimeSec: 37,
      bossTimeStr: '37秒',
      totalDmgM: 5.42,
      totalBossDmg: 1412000,
      totalHealing: 261000,
      totalDeaths: 26,
      author: 'Эхо по глистам 车队',
      title: '难 23 极限 37 秒秒杀木偶王',
      source: '世界纪录基准（jrdota #3 核验）',
      matchId: '世界纪录基准 · D23',
      date: '2026-12-12',
      tags: ['世界纪录基准', '37秒极速杀Boss', '38分02秒速通'],
      summary: '同款世界第一四核体系的极致提速局：全程仅用 38 分 02 秒，终局木偶王两阶段合计只活了 37 秒即被玛西+老奶奶吃满军团攻瞬间秒杀。',
      squad: [
        {
          slug: 'snapfire', name: '老奶奶主C', role: '清杂+破甲炮台', isAuthor: true, level: 30,
          totalDmg: '2,640,000 (48.7%)', bossDmg: '580,000 (41.0%)', healing: '46,000', kd: '2,180 / 6',
          rawDmg: 2640000, rawBossDmg: 580000, rawHealing: 46000, deaths: 6, last_hits: 2180,
          souvenirs: ['item_dark_carnival_relic_spread_shooter'],
          items: ['item_hydras_breath', 'item_treads_of_ermacor', 'item_greater_crit', 'item_satanic'],
          augments: '霹雳铁手主堆攻击次数与减甲，极速清波压缩至 38 分钟完赛',
        },
        {
          slug: 'marci', name: '玛西秒Boss', role: '37秒秒Boss核心', level: 30,
          totalDmg: '1,710,000 (31.5%)', bossDmg: '620,000 (44.0%)', healing: '78,000', kd: '620 / 5',
          rawDmg: 1710000, rawBossDmg: 620000, rawHealing: 78000, deaths: 5, last_hits: 620, scepter: true,
          souvenirs: ['item_dark_carnival_relic_royal_escort_sash'],
          items: ['item_ultimate_scepter', 'item_dc_spell_prism', 'item_greater_crit', 'item_treads_of_ermacor'],
          augments: '护卫全队高盾 + 怒拳破超高攻速，37 秒速溶双阶段木偶王',
        },
        {
          slug: 'legion_commander', name: '军团养攻', role: '永久叠攻发动机', level: 30,
          totalDmg: '640,000 (11.8%)', bossDmg: '165,000 (11.7%)', healing: '55,000', kd: '490 / 7',
          rawDmg: 640000, rawBossDmg: 165000, rawHealing: 55000, deaths: 7, last_hits: 490,
          souvenirs: ['item_dark_carnival_relic_aggrons_lucky_tibia'],
          items: ['item_treads_of_ermacor', 'item_desolator', 'item_satanic', 'item_greater_crit'],
          augments: '角斗士集结主堆冷却与上限，一路高频刷新叠加攻击力',
        },
        {
          slug: 'dazzle', name: '暗牧薄葬', role: '薄葬+编织减甲', level: 30,
          totalDmg: '430,000 (7.9%)', bossDmg: '47,000 (3.3%)', healing: '82,000', kd: '310 / 8',
          rawDmg: 430000, rawBossDmg: 47000, rawHealing: 82000, deaths: 8, last_hits: 310, scepter: true,
          souvenirs: ['item_dark_carnival_relic_dezun_charm'],
          items: ['item_starforge', 'item_dc_spell_prism', 'item_ultimate_scepter'],
          augments: '薄葬无缝保核 + 编织瞬间扒光木偶王护甲',
        },
      ],
    },
    {
      id: 'bench-d22-beibeihang',
      match_id: '9136940000',
      isCurated: true,
      isLive: false,
      parsed: true,
      radiantWin: true,
      difficulty: 22,
      estTier: '',
      diffLabel: '难 22',
      boss: '科里奥克奇（木偶王）',
      clearTimeSec: 2878,
      clearTimeStr: '47:58',
      bossTimeSec: 300,
      bossTimeStr: '5分00秒',
      totalDmgM: 5.42,
      totalBossDmg: 1332567,
      totalHealing: 218884,
      totalDeaths: 21,
      author: '贝贝航 车队（国服）',
      title: '双盾双炮台最高纪录 · 玛尔斯 + 船长 57% 减伤',
      source: '世界纪录基准（国服双盾体系最高 · jrdota #4 核验）',
      matchId: '世界纪录基准 · D22',
      date: '2026-12-11',
      tags: ['世界纪录基准', '船长57%减伤', '高容错抄作业'],
      summary: '不靠暗牧薄葬的极限稳健解：玛尔斯 13 条竞技场强化配奥术师护甲与赤红甲，船长 5 条朗姆酒强化实现全队 57% 延迟减伤 + 11.2 万治疗，风行者（散射棱镜 24 箭/秒）+ 老奶奶安全稳杀难 22 木偶王！',
      squad: [
        {
          slug: 'mars', name: '贝贝航 (玛尔斯)', role: '超级前排 + 全队加攻', isAuthor: true, level: 30,
          totalDmg: '782,328 (14.4%)', bossDmg: '24,187 (1.8%)', healing: '36,232', kd: '1,075 / 5',
          rawDmg: 782328, rawBossDmg: 24187, rawHealing: 36232, deaths: 5, last_hits: 1075, scepter: true,
          souvenirs: ['item_dark_carnival_relic_boomstick', 'item_dark_carnival_relic_juxtapose'],
          items: ['item_ultimate_scepter', 'item_crimson_guard', 'item_dc_arcanists_armor', 'item_shivas_guard'],
          augments: '热血竞技场 Lv.3 (13强化: 队友+240回血 / 击杀+45%攻击力 / 17.1s CD)',
        },
        {
          slug: 'kunkka', name: '船长减伤', role: '57%全队减伤 + 11万奶', level: 30,
          totalDmg: '988,059 (18.2%)', bossDmg: '66,369 (5.0%)', healing: '112,581', kd: '938 / 3',
          rawDmg: 988059, rawBossDmg: 66369, rawHealing: 112581, deaths: 3, last_hits: 938, scepter: true,
          souvenirs: ['item_dark_carnival_relic_captains_wheel'],
          items: ['item_treads_of_ermacor', 'item_shivas_guard', 'item_ristuls_devotion', 'item_octarine_core', 'item_ultimate_scepter', 'item_dc_spell_prism'],
          augments: '朗姆酒 (5强化, -44% CDR: 57%延迟减伤 / 16.3s CD) · 幽灵船 10.8s CD · 船长舵轮 7s',
        },
        {
          slug: 'windrunner', name: '风行炮台', role: '主Boss物理炮台', level: 30,
          totalDmg: '2,507,007 (46.2%)', bossDmg: '678,400 (50.9%)', healing: '18,854', kd: '1,066 / 6',
          rawDmg: 2507007, rawBossDmg: 678400, rawHealing: 18854, deaths: 6, last_hits: 1066,
          souvenirs: ['item_dark_carnival_relic_scattering_prism'],
          items: ['item_solar_crest', 'item_greater_crit', 'item_monkey_king_bar', 'item_dc_ballista'],
          augments: '集中火力 Lv.3 (11强化: 20.1s CD / 22s持续 / 无缝覆盖) · 散射棱镜 (24箭/秒)',
        },
        {
          slug: 'snapfire', name: '老奶奶副核', role: '副Boss物理炮台', level: 30,
          totalDmg: '1,143,666 (21.1%)', bossDmg: '563,611 (42.3%)', healing: '51,217', kd: '287 / 7',
          rawDmg: 1143666, rawBossDmg: 563611, rawHealing: 51217, deaths: 7, last_hits: 287,
          souvenirs: ['item_dark_carnival_relic_aggrons_lucky_tibia'],
          items: ['item_greater_crit', 'item_slippers_of_the_abyss', 'item_watchers_gaze', 'item_dc_ballista'],
          augments: '幸运胫骨 (8强化: +66%刷新概率) · 霹雳铁手 (5强化) · 爆炸伤害加成 +44%',
        },
      ],
    },
  ];

  // --------------------------------------------------------------------------
  // Scoped CSS Injection (<style id="dc-style-lb">)
  // --------------------------------------------------------------------------
  function injectStyles() {
    if (document.getElementById('dc-style-lb')) return;
    const style = document.createElement('style');
    style.id = 'dc-style-lb';
    style.textContent = `
      /* Champions Hall 6-Card Strip */
      #view-leaderboard .lb-champ-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 14px;
        margin-bottom: 18px;
      }
      #view-leaderboard .lb-champ-card {
        position: relative;
        padding: 15px 16px;
        border-radius: var(--radius-md);
        background: linear-gradient(165deg, rgba(38, 24, 58, 0.92), rgba(18, 12, 29, 0.96));
        border: 1px solid var(--border);
        box-shadow: var(--shadow-card);
        display: flex;
        flex-direction: column;
        gap: 8px;
        cursor: pointer;
        text-align: left;
        transition: transform 0.2s var(--ease-out), border-color 0.18s ease, box-shadow 0.2s ease;
      }
      #view-leaderboard .lb-champ-card:hover {
        transform: translateY(-3px);
        border-color: var(--gold-bright);
        box-shadow: var(--shadow-elev), var(--shadow-gold-glow);
      }
      #view-leaderboard .lb-champ-card.is-gold {
        border-color: rgba(247, 220, 148, 0.55);
        background: linear-gradient(160deg, rgba(64, 42, 22, 0.56), rgba(20, 13, 33, 0.96));
      }
      #view-leaderboard .lb-champ-card.is-crimson {
        border-color: rgba(224, 62, 82, 0.55);
        background: linear-gradient(160deg, rgba(64, 18, 36, 0.56), rgba(20, 13, 33, 0.96));
      }
      #view-leaderboard .lb-champ-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      #view-leaderboard .lb-flag-ico {
        width: 24px;
        height: 24px;
        object-fit: contain;
        flex-shrink: 0;
        filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.6));
      }
      #view-leaderboard .lb-champ-kicker {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 12px;
        font-weight: 700;
        color: var(--gold);
      }
      #view-leaderboard .lb-champ-val {
        font-family: var(--font-display);
        font-size: clamp(20px, 2.2vw, 26px);
        font-weight: 800;
        color: var(--gold-bright);
        line-height: 1.15;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      #view-leaderboard .lb-champ-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-top: auto;
        min-width: 0;
      }
      #view-leaderboard .lb-champ-sub {
        font-size: 11.5px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        min-width: 0;
      }
      #view-leaderboard .lb-squad-row {
        display: flex;
        align-items: center;
        gap: 5px;
      }
      #view-leaderboard .lb-hero-ava,
      #view-player .lb-hero-ava,
      #match-modal .lb-hero-ava {
        width: 34px;
        height: 24px;
        border-radius: 5px;
        object-fit: cover;
        border: 1px solid rgba(229, 193, 107, 0.36);
        background: var(--bg-void);
        flex-shrink: 0;
      }
      /* Benchmark Strip */
      #view-leaderboard .lb-bench-strip {
        margin-bottom: 18px;
        padding: 14px 16px;
      }
      #view-leaderboard .lb-bench-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 10px;
        margin-top: 10px;
      }
      #view-leaderboard .lb-bench-card {
        padding: 11px 12px;
        border-radius: var(--radius-sm);
        background: rgba(11, 7, 18, 0.62);
        border: 1px solid rgba(229, 193, 107, 0.28);
        cursor: pointer;
        text-align: left;
        display: flex;
        flex-direction: column;
        gap: 6px;
        transition: all 0.16s ease;
      }
      #view-leaderboard .lb-bench-card:hover {
        border-color: var(--gold-bright);
        background: rgba(229, 193, 107, 0.1);
        transform: translateY(-2px);
      }
      /* Inline Importer Banner */
      #view-leaderboard .lb-import-banner {
        padding: 16px 18px;
        margin-bottom: 18px;
        border-color: rgba(52, 211, 153, 0.42);
        background: linear-gradient(135deg, rgba(16, 46, 38, 0.62), rgba(32, 22, 48, 0.94));
      }
      #view-leaderboard .lb-import-form {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
        margin-top: 10px;
      }
      /* Rank Flags & Badges */
      #view-leaderboard .lb-rank-cell {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-weight: 800;
        font-family: var(--font-display);
        white-space: nowrap;
      }
      #view-leaderboard .lb-diff-gold,
      #view-player .lb-diff-gold,
      #match-modal .lb-diff-gold {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 11.5px;
        font-weight: 700;
        color: #1a1004;
        background: linear-gradient(135deg, var(--gold-bright), var(--gold));
        white-space: nowrap;
        flex-shrink: 0;
      }
      #view-leaderboard .lb-diff-violet,
      #view-player .lb-diff-violet,
      #match-modal .lb-diff-violet {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 11.5px;
        font-weight: 700;
        color: var(--violet);
        background: var(--violet-soft);
        border: 1px solid rgba(192, 132, 252, 0.4);
        white-space: nowrap;
        flex-shrink: 0;
      }
      #view-leaderboard .lb-diff-live,
      #view-player .lb-diff-live,
      #match-modal .lb-diff-live {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 11.5px;
        font-weight: 600;
        color: var(--text-dim);
        background: rgba(255, 255, 255, 0.055);
        border: 1px dashed rgba(255, 255, 255, 0.22);
        white-space: nowrap;
        flex-shrink: 0;
      }
      /* 2-Row Difficulty Classification Filter Bar */
      #view-leaderboard .lb-diff-bar {
        padding: 13px 16px;
        margin-bottom: 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      #view-leaderboard .lb-diff-row {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      #view-leaderboard .lb-diff-row-label {
        font-size: 11.5px;
        font-weight: 700;
        color: var(--gold);
        white-space: nowrap;
        min-width: 78px;
      }
      #view-leaderboard .lb-diff-pills {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        flex: 1;
        min-width: 0;
      }
      #view-leaderboard .lb-diff-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 4px 10px;
        border-radius: 999px;
        border: 1px solid var(--border);
        background: rgba(15, 10, 24, 0.72);
        color: var(--text-dim);
        font-size: 12px;
        font-weight: 600;
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
        transition: all 0.15s ease;
      }
      #view-leaderboard .lb-diff-pill:hover {
        border-color: var(--gold);
        color: var(--text);
        background: rgba(229, 193, 107, 0.12);
      }
      #view-leaderboard .lb-diff-pill.is-active {
        color: #1a1004;
        background: linear-gradient(135deg, var(--gold-bright), var(--gold));
        border-color: var(--gold-bright);
        font-weight: 800;
        box-shadow: 0 0 14px rgba(229, 193, 107, 0.35);
      }
      #view-leaderboard .lb-diff-pill.is-exact {
        padding: 3px 9px;
        font-size: 11.5px;
        border-radius: 8px;
      }
      #view-leaderboard .lb-diff-pill .cnt {
        opacity: 0.8;
        font-weight: 600;
      }
      #view-leaderboard .lb-diff-pill.is-active .cnt {
        opacity: 0.92;
        font-weight: 800;
      }
      /* Active Scope Summary Banner */
      #view-leaderboard .lb-scope-banner {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px 14px;
        padding: 10px 14px;
        margin-bottom: 12px;
        border-radius: var(--radius-sm);
        background: linear-gradient(135deg, rgba(44, 30, 66, 0.85), rgba(18, 12, 30, 0.92));
        border: 1px solid rgba(229, 193, 107, 0.36);
      }
      #view-leaderboard .lb-scope-text {
        font-size: 12.5px;
        font-weight: 700;
        color: var(--text);
        line-height: 1.45;
      }
      #view-leaderboard .lb-scope-actions {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      #view-leaderboard .lb-unparsed-pill,
      #match-modal .lb-unparsed-pill {
        display: inline-flex;
        padding: 2px 7px;
        border-radius: 6px;
        font-size: 11px;
        font-weight: 600;
        color: var(--text-muted);
        background: rgba(255, 255, 255, 0.045);
        border: 1px dashed rgba(255, 255, 255, 0.14);
        white-space: nowrap;
        flex-shrink: 0;
      }
      #view-leaderboard .lb-boss-badge,
      #match-modal .lb-boss-badge,
      #view-player .lb-boss-badge {
        white-space: nowrap;
        flex-shrink: 0;
      }
      #view-leaderboard .nw-nowrap,
      #match-modal .nw-nowrap,
      #view-player .nw-nowrap {
        white-space: nowrap;
      }
      #view-leaderboard .lb-pagination {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-top: 16px;
      }
      #view-leaderboard .lb-page-btns {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
      }
      /* 4-Teammate Run Report Modal */
      #match-modal .rr-summary-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 10px;
        margin-bottom: 14px;
      }
      #match-modal .rr-sum-card {
        padding: 10px 12px;
        border-radius: var(--radius-sm);
        background: rgba(11, 7, 18, 0.62);
        border: 1px solid var(--border);
        min-width: 0;
      }
      #match-modal .rr-sum-card .tabular {
        white-space: nowrap;
      }
      #match-modal .rr-tabs {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 8px;
        margin: 14px 0;
      }
      #match-modal .rr-tab {
        display: flex;
        align-items: center;
        gap: 9px;
        padding: 9px 11px;
        border-radius: var(--radius-sm);
        border: 1px solid var(--border);
        background: rgba(26, 18, 40, 0.72);
        color: var(--text);
        text-align: left;
        transition: all 0.16s ease;
      }
      #match-modal .rr-tab:hover {
        border-color: var(--border-strong);
        background: rgba(229, 193, 107, 0.09);
      }
      #match-modal .rr-tab.is-active {
        border-color: var(--gold-bright);
        background: linear-gradient(135deg, rgba(229, 193, 107, 0.2), rgba(45, 31, 68, 0.92));
        box-shadow: 0 0 18px rgba(229, 193, 107, 0.2);
      }
      #match-modal .rr-dossier {
        display: grid;
        grid-template-columns: 164px minmax(0, 1fr);
        grid-template-rows: auto 1fr;
        gap: 12px 16px;
        padding: 16px;
        border-radius: var(--radius-md);
        background: rgba(11, 7, 18, 0.56);
        border: 1px solid var(--border);
      }
      #match-modal .rr-portrait-box {
        grid-column: 1;
        grid-row: 1 / span 2;
      }
      #match-modal .rr-headline-box {
        grid-column: 2;
        grid-row: 1;
        min-width: 0;
      }
      #match-modal .rr-body-box {
        grid-column: 2;
        grid-row: 2;
        min-width: 0;
      }
      #match-modal .rr-portrait {
        width: 100%;
        aspect-ratio: 142 / 188;
        border-radius: var(--radius-md);
        object-fit: cover;
        object-position: center top;
        border: 1.5px solid rgba(229, 193, 107, 0.48);
        background: var(--bg-elev);
        display: block;
      }
      #match-modal .rr-portrait-placeholder {
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 28px;
        color: var(--gold);
      }
      #match-modal .rr-headline-hero-badges {
        display: none;
      }
      #match-modal .rr-stat-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
        margin: 0 0 14px;
      }
      #match-modal .rr-stat-box {
        padding: 8px 10px;
        border-radius: var(--radius-xs);
        background: rgba(26, 18, 40, 0.85);
        border: 1px solid rgba(255, 255, 255, 0.07);
        min-width: 0;
      }
      #match-modal .rr-slot0-note {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 8px;
        border-radius: 6px;
        font-size: 11px;
        font-weight: 600;
        color: var(--cyan);
        background: var(--cyan-soft);
        border: 1px solid rgba(56, 217, 245, 0.35);
      }
      /* Player View */
      #view-player .pl-search-deck {
        padding: 20px 22px;
        margin-bottom: 18px;
      }
      #view-player .pl-search-row {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-top: 12px;
      }
      #view-player .pl-dropdown {
        margin-top: 12px;
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
        gap: 8px;
      }
      #view-player .pl-cand-btn {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 10px;
        border-radius: var(--radius-sm);
        border: 1px solid var(--border);
        background: rgba(11, 7, 18, 0.7);
        color: var(--text);
        text-align: left;
        transition: all 0.15s ease;
      }
      #view-player .pl-cand-btn:hover {
        border-color: var(--gold-bright);
        background: rgba(229, 193, 107, 0.12);
      }
      #view-player .pl-cand-btn img {
        width: 36px;
        height: 36px;
        border-radius: 8px;
        object-fit: cover;
        border: 1px solid rgba(229, 193, 107, 0.4);
      }
      #view-player .pl-profile-head {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        padding: 18px 20px;
        margin-bottom: 16px;
      }
      #view-player .pl-avatar {
        width: 68px;
        height: 68px;
        border-radius: 14px;
        object-fit: cover;
        border: 2px solid var(--gold);
        box-shadow: var(--shadow-gold-glow);
        background: var(--bg-elev);
      }
      #view-player .pl-kpi-6 {
        display: grid;
        grid-template-columns: repeat(6, minmax(0, 1fr));
        gap: 12px;
        margin-bottom: 18px;
      }
      #view-player .pl-kpi-6 .kpi-value {
        white-space: nowrap;
      }
      #view-player .pl-notice-banner {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        padding: 12px 15px;
        border-radius: var(--radius-md);
        margin-bottom: 16px;
        font-size: 13px;
        line-height: 1.5;
        font-weight: 600;
      }
      #view-player .pl-notice-banner.is-amber {
        color: #fde68a;
        background: linear-gradient(135deg, rgba(180, 120, 16, 0.24), rgba(38, 26, 12, 0.72));
        border: 1px solid rgba(251, 191, 36, 0.48);
      }
      #view-player .pl-notice-banner.is-info {
        color: #bae6fd;
        background: linear-gradient(135deg, rgba(14, 116, 144, 0.24), rgba(14, 24, 42, 0.72));
        border: 1px solid rgba(56, 217, 245, 0.42);
      }
      #view-player .pl-privacy-tip {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        margin-top: 12px;
        padding: 9px 12px;
        border-radius: var(--radius-sm);
        background: linear-gradient(135deg, rgba(180, 120, 16, 0.14), rgba(20, 14, 34, 0.68));
        border: 1px solid rgba(251, 191, 36, 0.3);
        font-size: 12px;
        line-height: 1.55;
        color: var(--text-dim);
      }
      #view-player .pl-privacy-tip strong {
        color: #fde68a;
      }
      #view-player .pl-privacy-tip a {
        color: var(--gold-bright);
        text-decoration: underline;
        text-underline-offset: 2px;
      }
      #view-player .pl-fav-grid {
        display: grid;
        grid-template-columns: repeat(8, minmax(0, 1fr));
        gap: 10px;
        margin-bottom: 18px;
      }
      #view-player .pl-item-row {
        display: flex;
        align-items: center;
        gap: 4px;
        flex-wrap: nowrap;
      }
      #view-player .pl-item-ico {
        width: 32px;
        height: 24px;
        border-radius: 4px;
        object-fit: cover;
        border: 1px solid rgba(229, 193, 107, 0.34);
        background: var(--bg-void);
        cursor: pointer;
        transition: transform 0.14s ease, border-color 0.14s ease;
      }
      #view-player .pl-item-ico:hover {
        transform: scale(1.14);
        border-color: var(--gold-bright);
      }
      #view-player .pl-win-pill {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 38px;
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 11.5px;
        font-weight: 800;
        white-space: nowrap;
      }
      #view-player .pl-win-pill.is-win {
        color: var(--emerald);
        background: var(--emerald-soft);
        border: 1px solid rgba(52, 211, 153, 0.42);
      }
      #view-player .pl-win-pill.is-loss {
        color: var(--crimson-bright);
        background: var(--crimson-soft);
        border: 1px solid rgba(224, 62, 82, 0.42);
      }
      @media (max-width: 1120px) {
        #view-leaderboard .lb-champ-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        #view-leaderboard .lb-bench-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        #view-player .pl-kpi-6 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        #view-player .pl-fav-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
      }
      @media (max-width: 760px) {
        #view-leaderboard .lb-champ-grid { grid-template-columns: minmax(0, 1fr); }
        #view-leaderboard .lb-bench-grid { grid-template-columns: minmax(0, 1fr); }
        #match-modal .rr-summary-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        #match-modal .rr-tabs { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        #match-modal .rr-stat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        #view-player .pl-kpi-6 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        #view-player .pl-fav-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      }
      @media (max-width: 640px) {
        #view-leaderboard .lb-champ-card {
          padding: 12px 13px;
          gap: 6px;
        }
        #view-leaderboard .lb-champ-head {
          flex-wrap: wrap;
          gap: 6px;
        }
        #view-leaderboard .lb-champ-kicker {
          font-size: 11.5px;
        }
        #view-leaderboard .lb-champ-foot {
          flex-direction: column;
          align-items: flex-start;
          gap: 6px;
        }
        #view-leaderboard .lb-champ-sub {
          white-space: normal;
          overflow: visible;
          text-overflow: unset;
          line-height: 1.35;
        }
        #view-leaderboard .lb-diff-bar {
          padding: 11px 12px;
        }
        #view-leaderboard .lb-diff-row-label {
          min-width: auto;
          width: 100%;
        }
        #view-leaderboard .lb-scope-banner {
          padding: 10px 12px;
        }
        #match-modal .rr-summary-grid {
          gap: 7px;
          margin-bottom: 10px;
        }
        #match-modal .rr-sum-card {
          padding: 8px 9px;
        }
        #match-modal .rr-tabs {
          gap: 6px;
          margin: 10px 0;
        }
        #match-modal .rr-tab {
          padding: 7px 8px;
          gap: 7px;
        }
        #match-modal .rr-dossier {
          grid-template-columns: 88px minmax(0, 1fr);
          grid-template-rows: auto auto;
          gap: 10px 12px;
          padding: 12px;
        }
        #match-modal .rr-portrait-box {
          grid-column: 1;
          grid-row: 1;
        }
        #match-modal .rr-portrait-meta {
          display: none;
        }
        #match-modal .rr-portrait {
          width: 88px;
          height: 116px;
          aspect-ratio: auto;
        }
        #match-modal .rr-headline-box {
          grid-column: 2;
          grid-row: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 6px;
        }
        #match-modal .rr-headline-hero-badges {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 4px;
        }
        #match-modal .rr-body-box {
          grid-column: 1 / -1;
          grid-row: 2;
        }
        #match-modal .rr-stat-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 6px;
          margin: 0 0 10px;
        }
        #match-modal .rr-stat-box {
          padding: 7px 8px;
        }
      }
      /* .dem Full Build Inspector (Relics + Item-by-Item Socketed Augments + Eldritch Curses) */
      #match-modal .rr-dem-banner {
        display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
        padding: 9px 12px; margin-bottom: 12px; border-radius: 10px;
        background: linear-gradient(135deg, rgba(124, 58, 237, 0.16), rgba(229, 193, 107, 0.1));
        border: 1px solid rgba(192, 132, 252, 0.36);
        font-size: 12px;
      }
      #match-modal .rr-dem-item-grid {
        display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; margin-top: 6px;
      }
      #match-modal .rr-dem-item-card {
        padding: 9px 10px; border-radius: 10px;
        background: rgba(14, 9, 24, 0.85);
        border: 1px solid rgba(229, 193, 107, 0.22);
        display: flex; flex-direction: column; gap: 7px;
      }
      #match-modal .rr-dem-item-head {
        display: flex; align-items: center; gap: 8px;
      }
      #match-modal .rr-dem-item-head img {
        width: 36px; height: 27px; border-radius: 5px; object-fit: cover;
        border: 1px solid rgba(229, 193, 107, 0.35); flex-shrink: 0;
      }
      #match-modal .rr-dem-gems {
        display: flex; flex-direction: column; gap: 4px;
      }
      #match-modal .rr-gem-row {
        display: flex; align-items: center; flex-wrap: wrap; gap: 5px;
        padding: 3px 7px; border-radius: 6px; font-size: 11.5px; line-height: 1.35;
        background: rgba(255, 255, 255, 0.035); border-left: 3px solid #4ade80;
      }
      #match-modal .rr-gem-row.lv-1 { border-left-color: #4ade80; color: #bbf7d0; background: rgba(74, 222, 128, 0.08); }
      #match-modal .rr-gem-row.lv-2 { border-left-color: #38bdf8; color: #bae6fd; background: rgba(56, 189, 248, 0.09); }
      #match-modal .rr-gem-row.lv-3 { border-left-color: #c084fc; color: #e9d5ff; background: rgba(192, 132, 252, 0.12); }
      #match-modal .rr-gem-row.lv-4 { border-left-color: #fbbf24; color: #fef08a; background: rgba(251, 191, 36, 0.14); }
      #match-modal .rr-gem-row.lv-5 { border-left-color: #fb7185; color: #fecdd3; background: rgba(251, 113, 133, 0.16); }
      #match-modal .rr-gem-row.lv-6 { border-left-color: #f43f5e; color: #ffe4e6; background: rgba(244, 63, 94, 0.20); }
      #match-modal .rr-gem-tier {
        font-size: 10px; font-weight: 800; padding: 0 5px; border-radius: 4px;
        background: rgba(0, 0, 0, 0.38); flex-shrink: 0;
      }
      #match-modal .rr-eld-tag {
        font-size: 10px; padding: 1px 6px; border-radius: 99px;
        background: rgba(192, 132, 252, 0.22); border: 1px solid rgba(192, 132, 252, 0.52);
        color: #f3e8ff; white-space: nowrap;
      }
      @media (max-width: 720px) {
        #match-modal .rr-dem-item-grid { grid-template-columns: 1fr; }
      }

      /* Shared Global / Pro Leaderboard Mode Switcher */
      .lb-mode-switcher {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
        margin-bottom: 16px;
        padding: 6px;
        border-radius: 14px;
        background: rgba(16, 10, 30, 0.78);
        border: 1px solid rgba(229, 193, 107, 0.25);
        width: fit-content;
        max-width: 100%;
      }
      .lb-mode-tab {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 8px 16px;
        border-radius: 10px;
        font-size: 13.5px;
        font-weight: 800;
        color: var(--text-dim);
        text-decoration: none;
        border: 1px solid transparent;
        transition: all 0.18s ease;
        white-space: nowrap;
      }
      .lb-mode-tab:hover {
        color: var(--text);
        background: rgba(255, 255, 255, 0.05);
      }
      .lb-mode-tab.is-active {
        color: #1a1026;
        background: linear-gradient(135deg, #f7dc94, #d4a347);
        border-color: rgba(255, 244, 204, 0.75);
        box-shadow: 0 4px 16px rgba(212, 163, 71, 0.32);
      }
      .lb-mode-tab.is-pro.is-active {
        background: linear-gradient(135deg, #fde047, #f59e0b);
      }
      .lb-mode-pill {
        font-size: 11px;
        font-weight: 800;
        padding: 1px 7px;
        border-radius: 99px;
        background: rgba(0, 0, 0, 0.22);
        color: inherit;
      }
      .lb-mode-tab:not(.is-active) .lb-mode-pill {
        background: rgba(250, 204, 21, 0.14);
        color: #fde68a;
        border: 1px solid rgba(250, 204, 21, 0.3);
      }

      /* Dedicated #/pro Liquipedia Pro Leaderboard Styles */
      #view-pro .pro-sync-note {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
        padding: 11px 15px;
        border-radius: var(--radius-md);
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.12), rgba(56, 189, 248, 0.08));
        border: 1px solid rgba(52, 211, 153, 0.35);
        margin-bottom: 16px;
        font-size: 12.5px;
        color: var(--text);
        line-height: 1.5;
      }
      #view-pro .pro-kpi-grid {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 12px;
        margin-bottom: 18px;
      }
      #view-pro .pro-kpi-card {
        padding: 13px 15px;
        border-radius: var(--radius-md);
        background: linear-gradient(165deg, rgba(32, 21, 52, 0.92), rgba(16, 10, 28, 0.96));
        border: 1px solid var(--border);
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      #view-pro .pro-kpi-label {
        font-size: 11.5px;
        color: var(--text-dim);
      }
      #view-pro .pro-kpi-val {
        font-size: 22px;
        font-weight: 900;
        color: var(--gold-bright);
        line-height: 1.15;
      }
      #view-pro .pro-podium-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 14px;
        margin-bottom: 18px;
      }
      #view-pro .pro-podium-card {
        position: relative;
        padding: 16px 18px;
        border-radius: var(--radius-md);
        background: linear-gradient(160deg, rgba(46, 30, 68, 0.92), rgba(16, 10, 28, 0.97));
        border: 1px solid rgba(250, 204, 21, 0.35);
        box-shadow: var(--shadow-card);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      #view-pro .pro-podium-card.is-rank-1 {
        border-color: rgba(250, 204, 21, 0.78);
        background: linear-gradient(155deg, rgba(96, 62, 18, 0.42), rgba(20, 12, 34, 0.97));
        box-shadow: var(--shadow-card), 0 0 24px rgba(250, 204, 21, 0.16);
      }
      #view-pro .pro-podium-card.is-rank-2 {
        border-color: rgba(203, 213, 225, 0.55);
      }
      #view-pro .pro-podium-card.is-rank-3 {
        border-color: rgba(217, 119, 6, 0.55);
      }
      #view-pro .pro-rank-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 28px;
        height: 24px;
        padding: 0 7px;
        border-radius: 99px;
        font-size: 12px;
        font-weight: 900;
        background: rgba(255, 255, 255, 0.08);
        color: var(--text);
      }
      #view-pro .pro-rank-badge.r1 { background: linear-gradient(135deg, #fde047, #d97706); color: #1c1205; }
      #view-pro .pro-rank-badge.r2 { background: linear-gradient(135deg, #e2e8f0, #94a3b8); color: #0f172a; }
      #view-pro .pro-rank-badge.r3 { background: linear-gradient(135deg, #fdba74, #c2410c); color: #1c0f05; }
      #view-pro .pro-diff-pill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 2px 9px;
        border-radius: 99px;
        font-size: 12px;
        font-weight: 900;
        background: linear-gradient(135deg, rgba(245, 158, 11, 0.25), rgba(234, 179, 8, 0.14));
        border: 1px solid rgba(250, 204, 21, 0.58);
        color: #fef08a;
        white-space: nowrap;
      }
      #view-pro .pro-diff-pill.is-high {
        background: linear-gradient(135deg, rgba(225, 29, 72, 0.34), rgba(245, 158, 11, 0.24));
        border-color: rgba(251, 113, 133, 0.72);
        color: #ffe4e6;
      }
      #view-pro .pro-diff-pill.is-pending {
        background: rgba(148, 163, 184, 0.12);
        border-color: rgba(148, 163, 184, 0.32);
        color: var(--text-dim);
        font-weight: 700;
      }
      #view-pro .pro-table-wrap {
        overflow-x: auto;
        border-radius: var(--radius-md);
        border: 1px solid var(--border);
        background: rgba(15, 10, 26, 0.88);
      }
      #view-pro .pro-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 13px;
      }
      #view-pro .pro-table th {
        text-align: left;
        padding: 11px 12px;
        font-size: 11.5px;
        font-weight: 800;
        color: var(--text-dim);
        background: rgba(28, 18, 46, 0.92);
        border-bottom: 1px solid var(--border);
        white-space: nowrap;
      }
      #view-pro .pro-table td {
        padding: 10px 12px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        vertical-align: middle;
      }
      #view-pro .pro-table tbody tr:hover {
        background: rgba(250, 204, 21, 0.06);
      }
      #view-pro .pro-team-tag {
        display: inline-block;
        padding: 1px 6px;
        border-radius: 5px;
        font-size: 11px;
        font-weight: 800;
        color: #fde68a;
        background: rgba(250, 204, 21, 0.14);
        border: 1px solid rgba(250, 204, 21, 0.32);
        margin-right: 5px;
      }
      #view-pro .pro-lp-link {
        font-size: 10.5px;
        color: #7dd3fc;
        text-decoration: none;
        padding: 1px 5px;
        border-radius: 4px;
        background: rgba(56, 189, 248, 0.12);
        border: 1px solid rgba(56, 189, 248, 0.25);
        white-space: nowrap;
      }
      #view-pro .pro-lp-link:hover {
        background: rgba(56, 189, 248, 0.24);
      }
      #view-pro .lb-squad-row {
        display: flex;
        align-items: center;
        gap: 4px;
      }
      #view-pro .lb-hero-ava {
        width: 34px;
        height: 20px;
        border-radius: 4px;
        object-fit: cover;
        border: 1px solid rgba(229, 193, 107, 0.32);
      }
      @media (max-width: 960px) {
        #view-pro .pro-kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        #view-pro .pro-podium-grid { grid-template-columns: 1fr; }
      }

      /* Transparent OBS / Livestream Corner Overlay Mode (#/overlay/:id) */
      html.is-overlay-mode,
      body.is-overlay-mode {
        background: transparent !important;
        background-image: none !important;
        overflow: hidden !important;
        margin: 0 !important;
        padding: 0 !important;
        min-height: 0 !important;
      }
      body.is-overlay-mode::before,
      body.is-overlay-mode::after {
        display: none !important;
      }
      body.is-overlay-mode .carnival-canopy,
      body.is-overlay-mode .site-header,
      body.is-overlay-mode .site-footer,
      body.is-overlay-mode .mobile-drawer,
      body.is-overlay-mode #dc-toast-stack,
      body.is-overlay-mode .bg-ornament,
      body.is-overlay-mode .floating-community {
        display: none !important;
      }
      body.is-overlay-mode main.app-main,
      body.is-overlay-mode main {
        margin: 0 !important;
        padding: 8px !important;
        max-width: none !important;
        background: transparent !important;
      }
      #view-overlay {
        padding: 0 !important;
        margin: 0 !important;
        background: transparent !important;
      }
      .ov-card {
        width: 100%;
        max-width: 540px;
        border-radius: 18px;
        background: linear-gradient(145deg, rgba(24, 13, 38, 0.95), rgba(10, 6, 20, 0.97));
        border: 2.5px solid #f59e0b;
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.14);
        padding: 13px 17px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        font-family: "PingFang SC", "Hiragino Sans GB", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      .ov-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .ov-left {
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 0;
      }
      .ov-ava {
        width: 56px;
        height: 56px;
        border-radius: 12px;
        object-fit: cover;
        border: 2px solid #fbbf24;
        flex-shrink: 0;
        background: #140b24;
      }
      .ov-name {
        font-size: 26px;
        font-weight: 900;
        color: #ffffff;
        line-height: 1.08;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 245px;
      }
      .ov-sub {
        margin-top: 4px;
        font-size: 16px;
        font-weight: 800;
        color: #cbd5e1;
        white-space: nowrap;
      }
      .ov-sub .ov-wr {
        color: #34d399;
        font-weight: 900;
      }
      .ov-diff {
        flex-shrink: 0;
        padding: 8px 18px;
        border-radius: 13px;
        background: linear-gradient(135deg, #fde047 0%, #f59e0b 55%, #d97706 100%);
        color: #1a0e02;
        font-size: 29px;
        font-weight: 900;
        line-height: 1;
        box-shadow: 0 5px 16px rgba(245, 158, 11, 0.45), inset 0 1.5px 0 rgba(255, 255, 255, 0.45);
        white-space: nowrap;
      }
      .ov-bot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 7px 13px;
        border-radius: 10px;
        background: linear-gradient(90deg, rgba(251, 191, 36, 0.18), rgba(124, 58, 237, 0.24));
        border: 1.5px solid rgba(251, 191, 36, 0.5);
      }
      .ov-cta-lbl {
        font-size: 17px;
        font-weight: 900;
        color: #fef08a;
        white-space: nowrap;
      }
      .ov-cta-val {
        font-size: 23px;
        font-weight: 900;
        color: #38bdf8;
        letter-spacing: 0.4px;
        white-space: nowrap;
      }
      .lb-cutoffs-card {
        margin-bottom: 18px;
        padding: 16px 18px;
      }
      .lb-cutoffs-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
        margin-bottom: 12px;
      }
      .lb-cutoffs-grid {
        display: grid;
        grid-template-columns: repeat(6, minmax(0, 1fr));
        gap: 10px;
      }
      .lb-cutoff-tile {
        text-align: left;
        padding: 11px 12px;
        border-radius: 11px;
        background: rgba(12, 8, 22, 0.78);
        border: 1px solid rgba(229, 193, 107, 0.22);
        cursor: pointer;
        transition: all 0.15s ease;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .lb-cutoff-tile:hover {
        transform: translateY(-2px);
        border-color: var(--gold-bright);
        background: rgba(229, 193, 107, 0.10);
      }
      .lb-cutoff-tile.is-mythic {
        border-color: rgba(244, 63, 94, 0.48);
        background: linear-gradient(150deg, rgba(244, 63, 94, 0.14), rgba(14, 9, 24, 0.85));
      }
      .lb-cutoff-tile.is-master {
        border-color: rgba(192, 132, 252, 0.44);
        background: linear-gradient(150deg, rgba(168, 85, 247, 0.12), rgba(14, 9, 24, 0.85));
      }
      .lb-cutoff-tile.is-elite {
        border-color: rgba(251, 191, 36, 0.42);
      }
      .lb-cutoff-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        font-size: 11px;
        font-weight: 800;
      }
      .lb-cutoff-diff {
        font-size: 22px;
        font-weight: 900;
        color: var(--gold-bright);
        line-height: 1.15;
        letter-spacing: 0.2px;
      }
      .lb-cutoff-meta {
        font-size: 11px;
        color: var(--text-dim);
      }
      .lb-cutoff-calc {
        margin-top: 12px;
        padding-top: 11px;
        border-top: 1px dashed rgba(229, 193, 107, 0.18);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
        font-size: 12.5px;
      }
      .lb-cutoff-calc-form {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .lb-cutoff-calc-res {
        padding: 5px 11px;
        border-radius: 999px;
        background: rgba(56, 189, 248, 0.12);
        border: 1px solid rgba(56, 189, 248, 0.34);
        color: #e0f2fe;
        font-size: 12px;
        font-weight: 700;
      }
      .pl-pct-badge {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 10px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 800;
        border: 1px solid rgba(192, 132, 252, 0.45);
        background: rgba(168, 85, 247, 0.16);
        color: #f3e8ff;
      }
      @media (max-width: 1080px) {
        .lb-cutoffs-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      }
      @media (max-width: 600px) {
        .lb-cutoffs-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      }
    `;
    document.head.appendChild(style);
  }

  // --------------------------------------------------------------------------
  // Shared Helpers (Item Resolution, Rank Tier, Steam64 -> AccountID32)
  // --------------------------------------------------------------------------
  function resolveNumericItemKey(raw) {
    if (!raw && raw !== 0) return '';
    if (typeof raw === 'string') {
      const s = raw.trim();
      if (!s || s === '0') return '';
      if (s.startsWith('item_')) return s;
      if (/^\d+$/.test(s)) return NUMERIC_ITEM_ID_MAP[s] || '';
      return `item_${s}`;
    }
    const n = Number(raw);
    if (!n || n <= 0) return '';
    return NUMERIC_ITEM_ID_MAP[String(n)] || '';
  }

  function formatRankTier(rt) {
    const n = Number(rt || 0);
    if (!n || n < 10) return '未校准段位';
    const tier = Math.floor(n / 10);
    const star = n % 10;
    const names = ['', '先锋', '卫士', '中军', '统帅', '传奇', '万古流芳', '超凡入圣', '冠绝一世'];
    const base = names[tier] || `段位 ${tier}`;
    return tier >= 8 ? base : `${base} ${star || ''}`.trim();
  }

  function parseSteamAccountId(raw) {
    const s = String(raw || '').trim();
    if (!s) return null;
    // Match steamcommunity.com/profiles/7656119...
    const profMatch = s.match(/profiles\/(\d{17})/);
    const digits = profMatch ? profMatch[1] : s.replace(/\s+/g, '');
    if (/^\d{17}$/.test(digits)) {
      try {
        const diff = BigInt(digits) - 76561197960265728n;
        if (diff > 0n && diff < 4294967296n) return Number(diff);
      } catch {
        return null;
      }
    }
    if (/^\d{3,10}$/.test(digits)) {
      const n = Number(digits);
      if (n > 0 && n < 4294967296) return n;
    }
    return null;
  }

  function fixCopy(s) {
    return String(s || '').replace(/迷幻奇境/g, '迷乱奇境');
  }

  function renderHeroMiniAvatars(heroIdsOrSquad) {
    const list = Array.isArray(heroIdsOrSquad) ? heroIdsOrSquad : [];
    const slugs = list.map((x) => {
      if (typeof x === 'object' && x) return x.slug || DC.HERO_ID_TO_SLUG[Number(x.hero_id)];
      if (typeof x === 'number' || /^\d+$/.test(String(x))) return DC.HERO_ID_TO_SLUG[Number(x)];
      return String(x);
    }).filter((s) => s && DC.heroBySlug[s]);

    return `<div class="lb-squad-row">${slugs.slice(0, 4).map((slug) => {
      const h = DC.heroBySlug[slug];
      if (!h || !h.icon) return '';
      return `<img class="lb-hero-ava" src="${DC.esc(h.icon)}" alt="${DC.esc(h.cn)}" loading="lazy" ${DC.tipAttrs('hero', slug)}>`;
    }).join('')}</div>`;
  }

  function renderDifficultyBadge(run) {
    if (run.isCurated) {
      return `<span class="lb-diff-gold">👑 ${DC.esc(run.diffLabel || `难 ${run.difficulty}`)}</span>`;
    }
    if (Number(run.difficulty) > 0) {
      return `<span class="lb-diff-gold">难 ${Number(run.difficulty)}${run.diffVerified ? ' ✓' : ''}</span>`;
    }
    if (run.estTier) {
      return '<span class="lb-diff-violet">难6+ (阿哈利姆)</span>';
    }
    return '<span class="lb-diff-live">未定级</span>';
  }

  function renderBossBadge(bossStr) {
    const s = String(bossStr || '木偶王');
    const isAgh = s.includes('阿哈利姆') || s.toLowerCase().includes('aghanim');
    if (isAgh) {
      return '<span class="tag-pill lb-boss-badge text-crimson" style="border-color:rgba(224,62,82,0.45);background:var(--crimson-soft)">🔮 阿哈利姆</span>';
    }
    return '<span class="tag-pill lb-boss-badge text-gold">🎭 木偶王</span>';
  }

  function renderItemBadgeBtn(itemKey) {
    const key = resolveNumericItemKey(itemKey);
    if (!key) return '';
    const it = DC.itemById[key];
    if (it) {
      return `<button type="button" class="item-chip" data-open-recipe="${DC.esc(it.id)}" ${DC.tipAttrs(it.kind === 'antique' ? 'antique' : 'item', it.id)}>
        ${it.icon ? `<img src="${DC.esc(it.icon)}" alt="${DC.esc(it.cn)}" loading="lazy">` : ''}
        <span>${DC.nameHtml(it)}</span>
      </button>`;
    }
    const ent = DC.entryById[key];
    if (ent) {
      return `<span class="item-chip" style="cursor:default" ${DC.tipAttrs('entry', ent.id)}>
        ${ent.icon ? `<img src="${DC.esc(ent.icon)}" alt="${DC.esc(ent.title)}" style="width:24px;height:24px" loading="lazy">` : ''}
        <span>${DC.nameHtml(ent)}</span>
      </span>`;
    }
    return `<span class="tag-pill">${DC.esc(key.replace(/^item_/, ''))}</span>`;
  }

  // --------------------------------------------------------------------------
  // .dem Full Replay Build Cache & Renderer (Relics + Socketed Gems + Eldritch)
  // --------------------------------------------------------------------------
  const ELDRITCH_ID_MAP = {
    12993: 'item_dark_carnival_affix_eldritch_move_speed',
    12994: 'item_dark_carnival_affix_eldritch_attack_damage',
    12995: 'item_dark_carnival_affix_eldritch_spell_amplification',
    13004: 'item_dark_carnival_affix_eldritch_attack_speed',
    13006: 'item_dark_carnival_affix_eldritch_max_health',
    13007: 'item_dark_carnival_affix_eldritch_max_mana',
    13008: 'item_dark_carnival_affix_eldritch_item_gold_cost',
    13049: 'item_dark_carnival_affix_eldritch_strength',
    13050: 'item_dark_carnival_affix_eldritch_agility',
    13051: 'item_dark_carnival_affix_eldritch_intellect',
    13052: 'item_dark_carnival_affix_eldritch_all_stats',
  };
  const GEM_LV_LABEL = { 1: '普通', 2: '罕见', 3: '稀有', 4: '传说', 5: '远古', 6: '神圣' };
  const GENERIC_GEM_CN = {
    item_stat_bonus: '物品基础属性（属性与被动加成）',
    item_active_bonus: '物品主动技能（主动数值加成）',
    item_extra_charge: '物品额外充能（主动+1充能）',
    item_passive_bonus: '物品被动强化',
    item_cooldown: '物品冷却缩减',
  };
  const ARENA_CN = {
    cogliacci_arena: '木偶王竞技场',
    aghanim_arena: '阿哈利姆隐藏房',
    holdout_stadium: '3-3 竞技场坚守战',
    lich_arena: '巫妖 Boss 房',
    sven_arena: '斯温 Boss 房',
    morphling_arena: '水人 Boss 房',
    pugna_arena: '帕格纳 Boss 房',
    tidehunter_arena: '潮汐 Boss 房',
    lifestealer_arena: '噬魂鬼 Boss 房',
  };

  const matchBuildCache = new Map();

  async function fetchMatchBuild(matchId) {
    const mid = String(matchId || '').replace(/\D/g, '');
    if (!/^\d{8,12}$/.test(mid)) return { has_build: false, build: null };
    if (matchBuildCache.has(mid)) return matchBuildCache.get(mid);
    try {
      const res = await DC.apiGet(`/api/match/${mid}/build`, 10000);
      const out = {
        has_build: Boolean(res && res.has_build && res.build && Array.isArray(res.build.p) && res.build.p.length),
        build: (res && res.build) || null,
      };
      matchBuildCache.set(mid, out);
      return out;
    } catch {
      return { has_build: false, build: null };
    }
  }

  function findDemPlayerForMate(demBuild, mate, idx) {
    if (!demBuild || !Array.isArray(demBuild.p) || !demBuild.p.length) return null;
    const h = mate && (DC.heroBySlug[mate.slug] || DC.heroById[mate.hero_id]);
    const slug = (h && h.slug) || (mate && mate.slug) || '';
    if (slug) {
      return demBuild.p.find((dp) => dp.h === slug) || null;
    }
    return demBuild.p[idx] || null;
  }

  const RELIC_ROUND_STAGE = {
    0: '开局',
    1: '1-1',
    2: '1-2',
    3: '1-3',
    4: '1-4 Boss',
    5: '1-5 奖励',
    6: '2-1',
    7: '2-2',
    8: '2-3',
    9: '2-4 Boss',
    10: '2-5 奖励',
    11: '3-1',
    12: '3-2',
    13: '3-3',
    14: '终局',
    15: '终局',
    16: '终局',
  };

  function fmtRelicTimingBadge(rtObj) {
    if (!rtObj || typeof rtObj !== 'object') return '';
    const rNum = Number(rtObj.r);
    const sec = Number(rtObj.t || 0);
    const stage = Number.isFinite(rNum) && RELIC_ROUND_STAGE[rNum] !== undefined
      ? RELIC_ROUND_STAGE[rNum]
      : (rNum > 0 ? `R${rNum}` : '');
    const mm = Math.floor(Math.max(0, sec) / 60);
    const ss = Math.floor(Math.max(0, sec) % 60);
    const timeStr = sec > 0 ? `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}` : '';
    const parts = [stage, timeStr].filter(Boolean);
    if (!parts.length) return '';
    return `<span style="font-size:10.5px;font-weight:700;color:#6ee7b7;background:rgba(16,185,129,0.14);border:1px solid rgba(52,211,153,0.34);border-radius:999px;padding:1px 6px;margin-left:3px;white-space:nowrap">${DC.esc(parts.join(' · '))}</span>`;
  }

  function renderDemRelicsBlock(demPlayer) {
    const relics = (demPlayer && Array.isArray(demPlayer.r)) ? demPlayer.r : [];
    if (!relics.length) return '';
    const relicTimes = (demPlayer && Array.isArray(demPlayer.rt)) ? demPlayer.rt : [];
    const hasTimes = relicTimes.length > 0;
    return `
      <div style="margin-bottom:12px">
        <div class="rm-box-title">🏺 本局实装纪念品 / 运气 (${relics.length} 件 · ${hasTimes ? '按获得顺序 · ' : ''}官方 .dem 实况解包)</div>
        <div class="flex-wrap">
          ${relics.map((rawShortId, idx) => {
            const shortId = String(rawShortId || '');
            if (!shortId) return '';
            const fullId = shortId.startsWith('item_') ? shortId : `item_dark_carnival_relic_${shortId}`;
            const ent = DC.entryById[fullId];
            const timingHtml = hasTimes ? fmtRelicTimingBadge(relicTimes[idx]) : '';
            const ordHtml = hasTimes ? `<span style="font-size:10px;font-weight:800;color:var(--gold-bright);opacity:.85;margin-right:2px">#${idx + 1}</span>` : '';
            if (!ent) return `<span class="tag-pill text-gold">${ordHtml}${DC.esc(shortId)}${timingHtml}</span>`;
            return `<span class="item-chip" style="cursor:default;border-color:rgba(229,193,107,0.45)" ${DC.tipAttrs('entry', ent.id)}>
              ${ordHtml}${ent.icon ? `<img src="${DC.esc(ent.icon)}" alt="" style="width:24px;height:24px;border-radius:4px" loading="lazy">` : ''}
              <span>${DC.nameHtml(ent)}</span>${timingHtml}
            </span>`;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderDemSocketedItemsBlock(demPlayer, demBuild) {
    const items = (demPlayer && Array.isArray(demPlayer.i)) ? demPlayer.i : [];
    if (!items.length) return '';
    const mainItems = items.filter((it) => Number(it.s) < 6);
    const bpItems = items.filter((it) => Number(it.s) >= 6);
    const totalGems = items.reduce((acc, it) => acc + ((it.g && it.g.length) || 0), 0);

    const renderCard = (it) => {
      const itemIdStr = String((it && it.id) || '');
      const fullItemId = itemIdStr.startsWith('item_') ? itemIdStr : `item_${itemIdStr}`;
      const itemObj = DC.itemById[fullItemId] || null;
      const entObj = DC.entryById[fullItemId] || null;
      const icon = (itemObj && itemObj.icon) || (entObj && entObj.icon) || '';
      const titleHtml = itemObj ? DC.nameHtml(itemObj) : (entObj ? DC.nameHtml(entObj) : DC.esc(itemIdStr));
      const tipAttr = itemObj ? DC.tipAttrs(itemObj.kind === 'antique' ? 'antique' : 'item', itemObj.id) : (entObj ? DC.tipAttrs('entry', entObj.id) : '');
      const gems = Array.isArray(it.g) ? it.g : [];

      return `
        <div class="rr-dem-item-card">
          <div class="rr-dem-item-head">
            ${icon ? `<img src="${DC.esc(icon)}" alt="" ${tipAttr} ${itemObj ? `data-open-recipe="${DC.esc(itemObj.id)}" style="cursor:pointer"` : ''} loading="lazy">` : ''}
            <div style="min-width:0;flex:1">
              <div style="font-weight:700;font-size:12.5px;color:var(--gold-bright);cursor:${itemObj ? 'pointer' : 'default'}" ${tipAttr} ${itemObj ? `data-open-recipe="${DC.esc(itemObj.id)}"` : ''}>${titleHtml}</div>
              <div style="font-size:10.5px;color:var(--text-muted)">${gems.length ? `已镶嵌 ${gems.length} 颗强化宝石` : '未镶嵌强化宝石'}</div>
            </div>
          </div>
          ${gems.length ? `
            <div class="rr-dem-gems">
              ${gems.map((g) => {
                const lv = Math.max(1, Math.min(6, Number(g.lv) || 1));
                const gIdStr = String((g && g.id) || '');
                const fullGemId = gIdStr.startsWith('item_') ? gIdStr : `item_dark_carnival_affix_${gIdStr}`;
                const gEnt = DC.entryById[fullGemId];
                const gTitle = gEnt ? (gEnt.title || gEnt.cn || gIdStr) : (GENERIC_GEM_CN[gIdStr] || gIdStr.replace(/_/g, ' '));
                const eldEntryId = g.e ? ELDRITCH_ID_MAP[Number(g.e)] : '';
                const eldEnt = eldEntryId ? DC.entryById[eldEntryId] : null;
                const eldLabel = eldEnt
                  ? String(eldEnt.title || '').replace(/^邪异[：:\s·-]*/, '').replace(/Attack Damage/gi, '攻击力')
                  : (g.e ? `邪异#${g.e}` : '');
                return `
                  <div class="rr-gem-row lv-${lv}" ${gEnt ? DC.tipAttrs('entry', gEnt.id) : ''}>
                    <span class="rr-gem-tier">${GEM_LV_LABEL[lv] || `Lv.${lv}`}</span>
                    <span style="flex:1;min-width:0">${DC.esc(gTitle)}</span>
                    ${eldLabel ? `<span class="rr-eld-tag" ${eldEnt ? DC.tipAttrs('entry', eldEnt.id) : ''}>🔮 ${DC.esc(eldLabel)}</span>` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          ` : ''}
        </div>
      `;
    };

    const roundLabel = demBuild && demBuild.round
      ? `打到第 ${demBuild.round} 关${demBuild.arena && ARENA_CN[demBuild.arena] ? ` · ${ARENA_CN[demBuild.arena]}` : ''}`
      : '官方 .dem 终局解包';

    return `
      <div class="rr-dem-banner">
        <div><strong style="color:#e9d5ff">💎 官方 .dem 终局构筑实况</strong> <span class="text-dim">· ${DC.esc(roundLabel)} · 共镶嵌 <strong class="text-gold-bright">${totalGems}</strong> 颗强化宝石</span></div>
        <div class="flex-wrap" style="gap:8px;color:var(--text-dim)">
          <span>❤️ 买命 <strong class="text-crimson">${Number(demPlayer.l || 0)}</strong></span>
          <span>📘 经验书 <strong class="text-cyan">${Number(demPlayer.t || 0)}</strong></span>
          <span>🎲 刷商店 <strong class="text-gold">${Number(demPlayer.rr || 0)}</strong></span>
        </div>
      </div>
      <div style="margin-bottom:12px">
        <div class="rm-box-title">⚔️ 终局 6 格装备 & 逐件镶嵌强化宝石（悬停宝石看各档精确数值）</div>
        <div class="rr-dem-item-grid">
          ${mainItems.map(renderCard).join('')}
        </div>
      </div>
      ${bpItems.length ? `
        <div style="margin-bottom:12px">
          <div class="rm-box-title">🎒 背包物品 (${bpItems.length})</div>
          <div class="rr-dem-item-grid">
            ${bpItems.map(renderCard).join('')}
          </div>
        </div>
      ` : ''}
    `;
  }

  async function openReplayBuildModal(matchId, metaInfo = {}) {
    injectStyles();
    const mid = String(matchId || '').replace(/\D/g, '');
    if (!/^\d{8,12}$/.test(mid)) {
      DC.toast('无效的录像编号', 'warn');
      return;
    }
    DC.openMatchModal(
      `对局 #${DC.esc(mid)} · 纪念品 & 装备强化宝石实况`,
      '<div class="empty-state">⏳ 正在加载官方 .dem 终局纪念品与装备宝石解包数据…</div>'
    );
    const res = await fetchMatchBuild(mid);
    if (!res.has_build || !res.build || !Array.isArray(res.build.p) || !res.build.p.length) {
      DC.openMatchModal(
        `对局 #${DC.esc(mid)} · 纪念品 & 宝石解包`,
        `<div class="empty-state" style="padding:26px 18px">
          <div style="font-size:16px;font-weight:800;color:var(--gold-bright);margin-bottom:8px">⏳ 该录像正在排队等待后台完整 .dem 深度解包</div>
          <p class="text-dim" style="max-width:520px;margin:0 auto 14px;font-size:13px;line-height:1.6">
            后台采集器正在按「最高难度 & 最新对局优先」自动补全历史录像的纪念品与装备孔位宝石数据（每 15 分钟自动回填一批，新抓取的录像将直接自带完整宝石数据）。
          </p>
          <div class="flex-wrap" style="justify-content:center;gap:8px">
            <button type="button" class="btn-gold btn-sm" onclick="navigator.clipboard&&navigator.clipboard.writeText('${DC.esc(mid)}');DC.toast('已复制录像ID ${DC.esc(mid)}','success')">📋 复制录像 ID ${DC.esc(mid)}</button>
            <a href="https://www.opendota.com/matches/${DC.esc(mid)}" target="_blank" rel="noopener" class="btn-ghost btn-sm">去 OpenDota 查看 ↗</a>
          </div>
        </div>`
      );
      return;
    }

    const demBuild = res.build;
    const demTeamDmg = demBuild.p.reduce((s, dp) => s + Number(dp.d || 0), 0);
    const demTeamBossDmg = demBuild.p.reduce((s, dp) => s + Number(dp.bd || 0), 0);
    const demTeamHeal = demBuild.p.reduce((s, dp) => s + Number(dp.hl || 0), 0);
    const demBossLabel = demBuild.boss === 'aghanim'
      ? '阿哈利姆（隐藏关）'
      : (demBuild.boss === 'cogliacci'
        ? '科里奥克奇（木偶王）'
        : (demBuild.arena && ARENA_CN[demBuild.arena] ? ARENA_CN[demBuild.arena] : '迷乱奇境'));
    const syntheticRun = {
      match_id: mid,
      difficulty: Number(metaInfo.difficulty || 0),
      diffVerified: Number(metaInfo.difficulty || 0) >= 1,
      diffLabel: Number(metaInfo.difficulty || 0) >= 1 ? `难 ${metaInfo.difficulty}` : '',
      boss: demBossLabel,
      clearTimeStr: metaInfo.duration_str || '—',
      radiant_win: metaInfo.win !== false,
      parsed: true,
      totalDmgM: demTeamDmg > 0 ? demTeamDmg / 1e6 : 0,
      totalBossDmg: demTeamBossDmg,
      totalHealing: demTeamHeal,
      squad: demBuild.p.map((dp, idx) => {
        const h = DC.heroBySlug[dp.h] || null;
        return {
          slot: idx,
          slug: dp.h,
          name: h ? `${h.cn} (玩家 ${idx + 1})` : `玩家 ${idx + 1}`,
          rawDmg: Number(dp.d || 0),
          rawBossDmg: Number(dp.bd || 0),
          rawHealing: Number(dp.hl || 0),
          total_gold: Number(dp.tg || 0),
          gold_spent: Number(dp.gs || 0),
          net_worth: Number(dp.nw || 0),
          items: (dp.i || []).filter((it) => Number(it.s) < 6).map((it) => (it.id.startsWith('item_') ? it.id : `item_${it.id}`)),
          souvenirs: (dp.r || []).map((r) => (r.startsWith('item_') ? r : `item_dark_carnival_relic_${r}`)),
        };
      }),
    };
    openRunReport(syntheticRun, 0);
  }

  // --------------------------------------------------------------------------
  // Run Cache & 4-Teammate Switcher Run Report Modal (DC.openRunReport)
  // --------------------------------------------------------------------------
  const runCache = new Map();
  CURATED_BENCHMARKS.forEach((b) => {
    runCache.set(b.id, b);
    runCache.set(b.match_id, b);
  });

  function cacheRun(r) {
    if (!r) return;
    if (r.id) runCache.set(String(r.id), r);
    if (r.match_id) runCache.set(String(r.match_id), r);
  }

  function openRunReport(run, initialIdx = 0) {
    injectStyles();
    if (!run) {
      DC.toast('未找到该对局战报数据', 'warn');
      return;
    }
    cacheRun(run);
    const squad = Array.isArray(run.squad) ? run.squad : [];
    let activeIdx = Math.min(Math.max(0, initialIdx), Math.max(0, squad.length - 1));
    let currentRun = run;
    const initMidClean = String(run.match_id || run.matchId || '').replace(/\D/g, '');
    let demBuildState = matchBuildCache.has(initMidClean)
      ? { loading: false, ...matchBuildCache.get(initMidClean) }
      : { loading: Boolean(initMidClean && !run.isCurated), has_build: false, build: null };

    function buildModalContent() {
      const sq = Array.isArray(currentRun.squad) ? currentRun.squad : [];
      const p = sq[activeIdx] || sq[0] || null;
      const midClean = String(currentRun.match_id || currentRun.matchId || '').replace(/\D/g, '');
      const demPlayers = demBuildState.has_build && demBuildState.build && Array.isArray(demBuildState.build.p)
        ? demBuildState.build.p
        : [];
      const demHasDmg = demPlayers.some((dp) => Number(dp.d || 0) > 0);
      const demTeamDmg = demHasDmg ? demPlayers.reduce((s, dp) => s + Number(dp.d || 0), 0) : 0;
      const demTeamBossDmg = demHasDmg ? demPlayers.reduce((s, dp) => s + Number(dp.bd || 0), 0) : 0;
      const demTeamHeal = demPlayers.reduce((s, dp) => s + Number(dp.hl || 0), 0);

      const effTeamDmg = demHasDmg ? demTeamDmg : (Number(currentRun.totalDmgM) > 0 ? Number(currentRun.totalDmgM) * 1e6 : 0);
      const effTeamBossDmg = demHasDmg && demTeamBossDmg > 0 ? demTeamBossDmg : Number(currentRun.totalBossDmg || 0);
      const effTeamHeal = Number(currentRun.totalHealing) > 0 ? Number(currentRun.totalHealing) : demTeamHeal;
      const hasDmg = (currentRun.parsed || demHasDmg) && effTeamDmg > 0;
      const hasBossDmg = (currentRun.parsed || demHasDmg) && effTeamBossDmg > 0;

      const headerBar = `
        <div class="flex-between" style="flex-wrap:wrap;gap:10px;margin-bottom:12px">
          <div class="flex-wrap">
            ${renderDifficultyBadge(currentRun)}
            ${currentRun.radiantWin === false ? '<span class="tag-pill" style="background:rgba(244,63,94,.16);color:#fda4af;border-color:rgba(244,63,94,.4)">败局复盘</span>' : ''}
            ${sq.length >= 1 && sq.length < 4 && currentRun.radiantWin !== false ? `<span class="tag-pill" style="background:rgba(244,63,94,.18);color:#fda4af;border-color:rgba(244,63,94,.48);font-weight:800">🔥 ${sq.length === 1 ? '单刷 SOLO' : (sq.length === 2 ? '双人 DUO' : '三人 TRIO')}</span>` : ''}
            ${renderBossBadge(currentRun.boss)}
            ${currentRun.isCurated ? '<span class="tag-pill text-amber">★ 世界纪录基准</span>' : (demHasDmg ? '<span class="gem-badge-stat">💎 .dem 全4人伤害已核验</span>' : (currentRun.parsed ? '<span class="gem-badge-stat">已深度解析 ✅</span>' : '<span class="gem-badge-none">基础实况记录</span>'))}
            ${currentRun.date ? `<span class="text-muted" style="font-size:12px">${DC.esc(currentRun.date)}</span>` : ''}
          </div>
          <div class="flex-wrap">
            <button type="button" class="btn-gold btn-xs" id="rr-flex-card-btn">📸 4人通关海报</button>
            ${!currentRun.isCurated && midClean ? `
              <button type="button" class="btn-ghost btn-xs" id="rr-share-btn">🔗 复制战报链接</button>
              <a href="https://www.opendota.com/matches/${DC.esc(midClean)}" target="_blank" rel="noopener" class="btn-ghost btn-xs">OpenDota ↗</a>
              <button type="button" class="btn-ghost btn-xs" id="rr-refresh-btn">${demHasDmg ? '🔄 刷新数据' : '🔬 .dem 深度解包'}</button>
            ` : ''}
          </div>
        </div>

        <div class="rr-summary-grid">
          <div class="rr-sum-card">
            <div class="text-muted" style="font-size:11px">通关时长 / Boss 耗时</div>
            <div class="tabular text-gold-bright" style="font-size:17px;font-weight:800">${DC.esc(currentRun.clearTimeStr || DC.fmtTime(currentRun.clearTimeSec))}</div>
            <div class="text-muted" style="font-size:11px">${currentRun.bossTimeStr && currentRun.bossTimeStr !== '—' ? DC.esc(currentRun.bossTimeStr) : `全队阵亡 ${currentRun.totalDeaths ?? '—'} 次`}</div>
          </div>
          <div class="rr-sum-card">
            <div class="text-muted" style="font-size:11px">全队总伤害${demHasDmg ? ' (含1号位)' : ''}</div>
            <div class="tabular" style="font-size:17px;font-weight:800;color:${hasDmg ? 'var(--amber)' : 'var(--text-muted)'}">${hasDmg ? `${(effTeamDmg / 1e6).toFixed(2)}M` : '待深解析'}</div>
            <div class="text-muted" style="font-size:11px">${hasDmg ? `约 <span class="nw-nowrap">${DC.fmtCompact(effTeamDmg)}</span>` : '点击右上角刷新深度解析'}</div>
          </div>
          <div class="rr-sum-card">
            <div class="text-muted" style="font-size:11px">终局真 Boss 伤</div>
            <div class="tabular" style="font-size:17px;font-weight:800;color:${hasBossDmg ? 'var(--crimson-bright)' : 'var(--text-muted)'}">${hasBossDmg ? DC.fmtCompact(effTeamBossDmg) : '待深解析'}</div>
            <div class="text-muted" style="font-size:11px">${DC.esc(currentRun.boss || '木偶王')}</div>
          </div>
          <div class="rr-sum-card">
            <div class="text-muted" style="font-size:11px">全队总治疗 / 阵亡</div>
            <div class="tabular text-emerald" style="font-size:17px;font-weight:800">${effTeamHeal > 0 ? DC.fmtCompact(effTeamHeal) : '—'}</div>
            <div class="text-muted" style="font-size:11px">阵亡 ${currentRun.totalDeaths ?? '—'} 次${currentRun.avgRankTier ? ` · ${formatRankTier(currentRun.avgRankTier)}` : ''}</div>
          </div>
        </div>

        ${currentRun.summary ? `<div class="velvet-card" style="padding:10px 13px;font-size:12.5px;color:var(--text-dim);margin-bottom:10px">${DC.esc(fixCopy(currentRun.summary))}</div>` : ''}
      `;

      const tabsHtml = sq.length ? `
        <div class="rr-tabs" role="tablist" aria-label="4 名队友切换">
          ${sq.map((mate, idx) => {
            const h = DC.heroBySlug[mate.slug] || DC.heroById[mate.hero_id] || null;
            const pname = DC.cleanName(mate.name || mate.role || (h ? h.cn : `玩家 ${idx + 1}`)) || `玩家 ${idx + 1}`;
            const mateDem = demBuildState.has_build ? findDemPlayerForMate(demBuildState.build, mate, idx) : null;
            const mateDmgNum = (mateDem && Number(mateDem.d) > 0) ? Number(mateDem.d) : Number(mate.rawDmg || 0);
            const dmgText = mateDmgNum > 0
              ? DC.fmtCompact(mateDmgNum)
              : (mate.slot0_unparsed
                ? '待 .dem 补全'
                : (mate.totalDmg && String(mate.totalDmg) !== '0' && !String(mate.totalDmg).includes('未记录') ? String(mate.totalDmg).split(' ')[0] : '—'));
            return `
              <button type="button" class="rr-tab${idx === activeIdx ? ' is-active' : ''}" data-rr-tab="${idx}">
                ${h && h.icon ? `<img class="lb-hero-ava" src="${DC.esc(h.icon)}" alt="" style="width:40px;height:28px">` : ''}
                <div style="min-width:0;flex:1">
                  <div style="font-size:12.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${(() => { const ci = resolvePlayerCountry(mate.account_id || mate.accountId, mate.country); return `<span title="${DC.esc(ci.tip)}" style="margin-right:3px">${ci.flag}</span>`; })()}<span data-no-i18n>${DC.esc(pname)}</span></div>
                  <div style="font-size:11px;color:var(--text-dim);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${h ? DC.esc(h.cn) : ''} · <span class="nw-nowrap">${DC.esc(dmgText)}</span></div>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      ` : '';

      let dossierHtml = '<div class="empty-state">该战报暂无队友明细。</div>';
      if (p) {
        const h = DC.heroBySlug[p.slug] || DC.heroById[p.hero_id] || null;
        const pname = DC.cleanName(p.name || p.role || (h ? h.cn : '匿名玩家')) || '匿名玩家';
        const items = (Array.isArray(p.items) ? p.items : []).map(resolveNumericItemKey).filter(Boolean);
        const backpack = (Array.isArray(p.backpack) ? p.backpack : []).map(resolveNumericItemKey).filter(Boolean);
        const souvenirs = (Array.isArray(p.souvenirs) ? p.souvenirs : []).filter(Boolean);
        const dpActive = demBuildState.has_build ? findDemPlayerForMate(demBuildState.build, p, activeIdx) : null;

        const effPlayerDmg = (dpActive && Number(dpActive.d) > 0) ? Number(dpActive.d) : Number(p.rawDmg || 0);
        const effPlayerBossDmg = (dpActive && Number(dpActive.d) > 0) ? Number(dpActive.bd || 0) : Number(p.rawBossDmg || 0);
        const effPlayerHeal = (dpActive && Number(dpActive.hl) > 0) ? Number(dpActive.hl) : Number(p.rawHealing || 0);
        const dmgSharePct = (effTeamDmg > 0 && effPlayerDmg > 0) ? ` <span class="text-muted" style="font-size:11.5px;font-weight:600">(${(effPlayerDmg / effTeamDmg * 100).toFixed(1)}%)</span>` : '';
        const bossSharePct = (effTeamBossDmg > 0 && effPlayerBossDmg > 0) ? ` <span class="text-muted" style="font-size:11.5px;font-weight:600">(${(effPlayerBossDmg / effTeamBossDmg * 100).toFixed(1)}%)</span>` : '';
        const isStillSlot0Unparsed = Boolean(p.slot0_unparsed && effPlayerDmg <= 0);

        const dmgDisplay = effPlayerDmg > 0
          ? `<strong class="text-amber tabular nw-nowrap" style="font-size:16px">${DC.fmtNum(effPlayerDmg)}</strong>${dmgSharePct}`
          : (isStillSlot0Unparsed
            ? '<span class="rr-slot0-note">⏳ 1号位待 .dem 录像补全（OpenDota 未记录）</span>'
            : (p.totalDmg && p.totalDmg !== '0' && !String(p.totalDmg).includes('未记录')
              ? `<strong class="text-amber tabular nw-nowrap" style="font-size:15px">${DC.esc(p.totalDmg)}</strong>`
              : '<span class="text-muted">待深解析</span>'));

        const bossDmgDisplay = effPlayerBossDmg > 0
          ? `<strong class="text-crimson tabular nw-nowrap" style="font-size:16px">${DC.fmtNum(effPlayerBossDmg)}</strong>${bossSharePct}`
          : (isStillSlot0Unparsed
            ? '<span class="text-muted" style="font-size:12px">待 .dem 补全</span>'
            : (p.bossDmg && p.bossDmg !== '0' && !String(p.bossDmg).includes('未记录')
              ? `<strong class="text-crimson tabular nw-nowrap" style="font-size:15px">${DC.esc(p.bossDmg)}</strong>`
              : (effPlayerDmg > 0 ? '<span class="text-muted">0</span>' : '<span class="text-muted">待深解析</span>')));

        const healDisplay = effPlayerHeal > 0
          ? DC.fmtNum(effPlayerHeal)
          : (p.healing && p.healing !== '0' ? DC.esc(p.healing) : '—');

        const estTotalGoldFromGpm = (Number(p.gpm) > 0 && Number(currentRun.clearTimeSec) > 0)
          ? Math.round(Number(p.gpm) * Number(currentRun.clearTimeSec) / 60)
          : 0;
        const effTotalGold = Number(dpActive?.tg || 0) || Number(p.total_gold || 0) || estTotalGoldFromGpm;
        const effEquipVal = Number(dpActive?.nw || 0) || Number(p.net_worth || 0);
        const goldMainHtml = effTotalGold > 0
          ? `<strong class="text-gold-bright tabular nw-nowrap" style="font-size:15px">${DC.fmtCompact(effTotalGold)}</strong>`
          : (effEquipVal > 0 ? `<strong class="text-gold tabular nw-nowrap" style="font-size:15px">${DC.fmtCompact(effEquipVal)}</strong>` : '—');
        const goldSubHtml = (effTotalGold > 0 && effEquipVal > 0 && effEquipVal < effTotalGold)
          ? `<div class="text-muted" style="font-size:10.5px;margin-top:1px">终局装备值 ${DC.fmtCompact(effEquipVal)}（余款用于宝石/刷店/买命）</div>`
          : (effTotalGold > 0 ? '<div class="text-muted" style="font-size:10.5px;margin-top:1px">本局总收入（含宝石/刷店/买命消耗）</div>' : '');

        const portraitSrc = h && (h.vert_icon || h.icon);
        const portraitHtml = portraitSrc
          ? `<img class="rr-portrait" src="${DC.esc(portraitSrc)}" alt="${DC.esc(h.cn)}" ${DC.tipAttrs('hero', h.slug)}>`
          : `<div class="rr-portrait rr-portrait-placeholder" aria-hidden="true">🛡️</div>`;

        dossierHtml = `
          <div class="rr-dossier">
            <div class="rr-portrait-box">
              ${portraitHtml}
              <div class="rr-portrait-meta" style="margin-top:8px;text-align:center">
                <div style="font-weight:700;color:var(--gold-bright);font-size:14px">${h ? DC.nameHtml(h) : DC.esc(p.slug || '')}</div>
                <div class="flex-wrap" style="justify-content:center;margin-top:5px;gap:4px">
                  ${p.level ? `<span class="stat-chip" style="font-size:11px;padding:1px 7px">Lv.${p.level}</span>` : ''}
                  ${p.scepter ? '<span class="gem-badge-active">蓝杖 ✓</span>' : ''}
                  ${p.shard ? '<span class="gem-badge-stat">魔晶 ✓</span>' : ''}
                </div>
              </div>
            </div>

            <div class="rr-headline-box">
              <div class="flex-between" style="flex-wrap:wrap;gap:8px">
                <div style="min-width:0">
                  <div style="font-size:16px;font-weight:800;color:var(--text);line-height:1.25;word-break:break-word;display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                    ${(() => { const ci = resolvePlayerCountry(p.account_id || p.accountId, p.country); return `<span title="${DC.esc(ci.tip)}" style="font-size:15px;line-height:1;cursor:help">${ci.flag}</span><span data-no-i18n>${DC.esc(pname)}</span><span class="tag-pill" style="font-size:10.5px;padding:1px 6px;color:var(--text-dim)" title="${DC.esc(ci.tip)}">${DC.esc(ci.badgeLabel)}</span>`; })()}
                  </div>
                  ${p.role && p.role !== p.name ? `<div style="font-size:12px;color:var(--gold)">${DC.esc(DC.cleanName(p.role))}</div>` : ''}
                  <div class="rr-headline-hero-badges" style="margin-top:4px">
                    <span style="font-size:12px;font-weight:700;color:var(--gold-bright)">${h ? DC.nameHtml(h) : DC.esc(p.slug || '')}</span>
                    ${p.level ? `<span class="stat-chip" style="font-size:10.5px;padding:1px 6px">Lv.${p.level}</span>` : ''}
                    ${p.scepter ? '<span class="gem-badge-active" style="font-size:10px">蓝杖</span>' : ''}
                    ${p.shard ? '<span class="gem-badge-stat" style="font-size:10px">魔晶</span>' : ''}
                  </div>
                </div>
                <div class="flex-wrap" style="gap:6px">
                  <button type="button" class="btn-gold btn-sm" id="rr-import-builder">🛠️ 导入构筑台 →</button>
                  ${p.account_id ? `<button type="button" class="btn-ghost btn-sm" id="rr-view-player" data-aid="${DC.esc(p.account_id)}">🔎 查该玩家 →</button>` : ''}
                </div>
              </div>
            </div>

            <div class="rr-body-box">
              <div class="rr-stat-grid">
                <div class="rr-stat-box" style="${isStillSlot0Unparsed ? 'grid-column:span 2' : ''}">
                  <div class="text-muted" style="font-size:11px">个人总伤害${dpActive && Number(dpActive.d) > 0 ? ' · .dem实况' : ''}</div>
                  <div style="margin-top:3px">${dmgDisplay}</div>
                </div>
                <div class="rr-stat-box">
                  <div class="text-muted" style="font-size:11px">真 Boss 本体伤</div>
                  <div style="margin-top:3px">${bossDmgDisplay}</div>
                </div>
                <div class="rr-stat-box">
                  <div class="text-muted" style="font-size:11px">团队治疗量</div>
                  <div class="text-emerald tabular nw-nowrap" style="font-size:15px;font-weight:700;margin-top:2px">${healDisplay}</div>
                </div>
                <div class="rr-stat-box">
                  <div class="text-muted" style="font-size:11px">本局累计金币</div>
                  <div style="margin-top:2px">${goldMainHtml}${goldSubHtml}</div>
                </div>
                <div class="rr-stat-box">
                  <div class="text-muted" style="font-size:11px">${(dpActive && Number(dpActive.k) > 0) || Number(p.crates || 0) > 0 ? '击杀 / 阵亡' : '补刀 / 阵亡'}</div>
                  <div class="tabular" style="font-size:13px;font-weight:700;margin-top:2px">
                    ${(() => {
                      const cleanKills = dpActive && Number(dpActive.k) > 0 ? Number(dpActive.k) : p.last_hits;
                      const cratesCnt = dpActive && Number(dpActive.cr) > 0 ? Number(dpActive.cr) : Number(p.crates || 0);
                      if (cleanKills !== undefined) {
                        const unitLbl = (dpActive && Number(dpActive.k) > 0) || cratesCnt > 0 ? '杀' : '刀';
                        const crateNote = cratesCnt > 0 ? `<div class="text-muted nw-nowrap" style="font-size:10px;font-weight:400;margin-top:2px">已剔除 ${cratesCnt} 木箱/破坏物</div>` : '';
                        return `<span class="nw-nowrap">${DC.fmtNum(cleanKills)} ${unitLbl}</span> / <span class="nw-nowrap">${p.deaths ?? 0} 死</span>${crateNote}`;
                      }
                      return `<span class="nw-nowrap">${DC.esc(p.kd || '—')}</span>`;
                    })()}
                  </div>
                </div>
              </div>

              ${(() => {
                const dp = demBuildState.has_build ? findDemPlayerForMate(demBuildState.build, p, activeIdx) : null;
                if (dp) {
                  return renderDemRelicsBlock(dp) + renderDemSocketedItemsBlock(dp, demBuildState.build);
                }
                const loadingBanner = demBuildState.loading
                  ? '<div class="rr-dem-banner"><span class="text-dim">⏳ 正在读取官方 .dem 录像纪念品与装备镶嵌强化宝石…</span></div>'
                  : '';
                return `
                  ${loadingBanner}
                  <div style="margin-bottom:12px">
                    <div class="rm-box-title">⚔️ 终局 6 格出装（悬停看参数 · 点击看合成树）</div>
                    <div class="flex-wrap">
                      ${items.length ? items.map(renderItemBadgeBtn).join('') : '<span class="text-muted" style="font-size:12px">暂无装备数据</span>'}
                    </div>
                  </div>
                  ${backpack.length ? `
                    <div style="margin-bottom:12px">
                      <div class="rm-box-title">🎒 背包物品</div>
                      <div class="flex-wrap">${backpack.map(renderItemBadgeBtn).join('')}</div>
                    </div>
                  ` : ''}
                  ${souvenirs.length ? `
                    <div style="margin-bottom:12px">
                      <div class="rm-box-title">🏺 装备纪念品 (Souvenirs)</div>
                      <div class="flex-wrap">
                        ${souvenirs.map((sid) => {
                          const ent = DC.entryById[sid];
                          if (!ent) return `<span class="tag-pill">${DC.esc(sid)}</span>`;
                          return `<span class="item-chip" style="cursor:default" ${DC.tipAttrs('entry', ent.id)}>
                            ${ent.icon ? `<img src="${DC.esc(ent.icon)}" alt="" style="width:24px;height:24px" loading="lazy">` : ''}
                            <span>${DC.nameHtml(ent)}</span>
                          </span>`;
                        }).join('')}
                      </div>
                    </div>
                  ` : ''}
                `;
              })()}

              ${p.augments ? `<div class="override-cyan"><strong>✨ 战局强化与备注：</strong>${DC.esc(fixCopy(DC.cleanName(p.augments)))}</div>` : ''}
            </div>
          </div>
        `;
      }

      return headerBar + tabsHtml + dossierHtml;
    }

    function renderModal() {
      const midCleanTitle = String(currentRun.match_id || currentRun.matchId || '').replace(/\D/g, '');
      const midDisp = currentRun.isCurated
        ? fixCopy(currentRun.title)
        : `对局 #${midCleanTitle} · ${currentRun.radiantWin === false ? '4 人败局复盘战报' : '4 人通关战报'}`;
      DC.openMatchModal(DC.esc(midDisp), buildModalContent());

      const bodyEl = document.getElementById('match-modal-body');
      if (!bodyEl) return;

      bodyEl.querySelectorAll('[data-rr-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeIdx = Number(btn.getAttribute('data-rr-tab')) || 0;
          renderModal();
    const mmEl = document.getElementById('match-modal');
    if (mmEl && window.DC_I18N && DC.state && DC.state.lang && DC.state.lang !== 'zh') {
      window.DC_I18N.translateDom(mmEl);
    }
        });
      });

      const impBtn = bodyEl.querySelector('#rr-import-builder');
      if (impBtn) {
        impBtn.addEventListener('click', () => {
          const sq = Array.isArray(currentRun.squad) ? currentRun.squad : [];
          const mate = sq[activeIdx] || sq[0];
          if (!mate) return;
          const h = DC.heroBySlug[mate.slug] || DC.heroById[mate.hero_id];
          const slug = h ? h.slug : mate.slug;
          const items = (Array.isArray(mate.items) ? mate.items : []).map(resolveNumericItemKey).filter((id) => id && DC.itemById[id]);
          const dpImp = demBuildState.has_build ? findDemPlayerForMate(demBuildState.build, mate, activeIdx) : null;
          const demRelics = dpImp && Array.isArray(dpImp.r)
            ? dpImp.r.map((r) => (r.startsWith('item_') ? r : `item_dark_carnival_relic_${r}`)).filter((id) => DC.entryById[id])
            : [];
          const souvenirs = demRelics.length
            ? demRelics
            : (Array.isArray(mate.souvenirs) ? mate.souvenirs : []).filter((id) => id && DC.entryById[id]);
          DC.closeModals();
          if (typeof DC.loadBuildInPlanner === 'function') {
            DC.loadBuildInPlanner({
              heroSlug: slug,
              items,
              souvenirs,
              level: mate.level || 25,
              label: `${DC.cleanName(mate.name || (h ? h.cn : slug))} · ${currentRun.diffLabel || `#${currentRun.match_id}`}`,
            });
          } else {
            DC.navigate(`#/builder/${slug}?items=${encodeURIComponent(items.join(','))}`);
          }
        });
      }

      const plBtn = bodyEl.querySelector('#rr-view-player');
      if (plBtn) {
        plBtn.addEventListener('click', () => {
          const aid = plBtn.getAttribute('data-aid');
          if (aid) {
            DC.closeModals();
            DC.navigate(`#/player/${aid}`);
          }
        });
      }

      const flexBtn = bodyEl.querySelector('#rr-flex-card-btn');
      if (flexBtn) {
        flexBtn.addEventListener('click', () => {
          if (window.MidwayShareCards && typeof window.MidwayShareCards.openSquadClearCard === 'function') {
            window.MidwayShareCards.openSquadClearCard(currentRun, demBuildState);
          } else {
            DC.toast('海报模块加载中，请稍候重试', 'warn');
          }
        });
      }

      const shareBtn = bodyEl.querySelector('#rr-share-btn');
      if (shareBtn) {
        shareBtn.addEventListener('click', () => {
          const mid = String(currentRun.match_id || currentRun.matchId || '').replace(/\D/g, '');
          if (!mid) return;
          const shareUrl = typeof DC.buildCleanShareUrl === 'function'
            ? DC.buildCleanShareUrl('/leaderboard/', { match: mid })
            : `${window.location.origin}/#/leaderboard?match=${mid}`;
          DC.copyText(shareUrl).then((ok) => {
            DC.toast(ok ? `🔗 已复制战报分享链接：${shareUrl}` : shareUrl, ok ? 'success' : 'info', 3600);
          });
        });
      }

      const refBtn = bodyEl.querySelector('#rr-refresh-btn');
      if (refBtn) {
        refBtn.addEventListener('click', async () => {
          const mid = String(currentRun.match_id || currentRun.matchId || '').replace(/\D/g, '');
          if (!mid) return;
          refBtn.disabled = true;
          refBtn.textContent = '⏳ 正在触发官方 .dem 深度解包…';
          try {
            const anRes = await DC.apiPost(`/api/match/${mid}/analyze`, { force: true }, 18000);
            if (anRes && anRes.cached && anRes.run) {
              if (anRes.build) matchBuildCache.set(mid, { ok: true, has_build: true, build: anRes.build });
              demBuildState = anRes.build ? { loading: false, has_build: true, build: anRes.build } : demBuildState;
              currentRun = anRes.run;
              cacheRun(currentRun);
              renderModal();
    const mmEl = document.getElementById('match-modal');
    if (mmEl && window.DC_I18N && DC.state && DC.state.lang && DC.state.lang !== 'zh') {
      window.DC_I18N.translateDom(mmEl);
    }
              DC.toast(`对局 #${mid} 官方 .dem 实况已刷新！`, 'success');
              return;
            }
            if (anRes && anRes.ok && anRes.status === 'running') {
              DC.toast(`已启动 #${mid} 云端 .dem 解包（约 15–40 秒），请稍候…`, 'info', 4000);
              let done = false;
              for (let i = 0; i < 24; i++) {
                await new Promise((r) => setTimeout(r, 5000));
                const st = await DC.apiGet(`/api/match/${mid}/analyze-status`, 12000).catch(() => null);
                if (!st) continue;
                if (st.status === 'done' && st.run) {
                  if (st.build) matchBuildCache.set(mid, { ok: true, has_build: true, build: st.build });
                  demBuildState = st.build ? { loading: false, has_build: true, build: st.build } : demBuildState;
                  currentRun = st.run;
                  cacheRun(currentRun);
                  const modalEl = document.getElementById('match-modal');
                  if (modalEl && (modalEl.classList.contains('open') || modalEl.classList.contains('is-open'))) {
                    renderModal();
    const mmEl = document.getElementById('match-modal');
    if (mmEl && window.DC_I18N && DC.state && DC.state.lang && DC.state.lang !== 'zh') {
      window.DC_I18N.translateDom(mmEl);
    }
                  }
                  DC.toast(st.note || `对局 #${mid} 官方 .dem 实况解包完成！`, 'success', 4200);
                  if (DC.state.route === 'leaderboard') fetchLeaderboardRuns();
                  done = true;
                  break;
                }
                if (st.status === 'pending_parse' || st.status === 'error') {
                  DC.toast(st.note || '解包暂未完成，请稍后重试', 'warn', 4500);
                  done = true;
                  break;
                }
              }
              if (!done) DC.toast('云端解包仍在进行中，稍后重新点开即可看到完整数据', 'info', 4000);
            } else {
              DC.toast((anRes && (anRes.note || anRes.error)) || '暂无法刷新', 'warn', 4000);
            }
          } catch (err) {
            DC.toast(`刷新失败：${err && err.message ? err.message : String(err)}`, 'error');
          } finally {
            refBtn.disabled = false;
            refBtn.textContent = '🔬 .dem 深度解包';
          }
        });
      }
    }

    renderModal();
    const mmEl = document.getElementById('match-modal');
    if (mmEl && window.DC_I18N && DC.state && DC.state.lang && DC.state.lang !== 'zh') {
      window.DC_I18N.translateDom(mmEl);
    }
    // Resolve uncached teammate Steam countries for the modal seamlessly
    const missingCountryIds = (Array.isArray(currentRun.squad) ? currentRun.squad : [])
      .map((m) => Number(m && (m.account_id || m.accountId) || 0))
      .filter((aid) => aid > 0 && !Object.prototype.hasOwnProperty.call(steamCountryCache, String(aid)) && !(DC.getPro(aid) && DC.getPro(aid).country));
    if (missingCountryIds.length) {
      DC.apiPost('/api/player-countries', { account_ids: missingCountryIds }, 4000).then((cRes) => {
        if (cRes && cRes.ok && cRes.countries) {
          let changed = false;
          Object.entries(cRes.countries).forEach(([k, v]) => {
            steamCountryCache[String(k)] = String(v || '').toLowerCase();
            if (v) changed = true;
          });
          const modalEl = document.getElementById('match-modal');
          if (changed && modalEl && (modalEl.classList.contains('open') || modalEl.classList.contains('is-open'))) {
            renderModal();
    const mmEl = document.getElementById('match-modal');
    if (mmEl && window.DC_I18N && DC.state && DC.state.lang && DC.state.lang !== 'zh') {
      window.DC_I18N.translateDom(mmEl);
    }
          }
        }
      }).catch(() => {});
    }
    if (demBuildState.loading && initMidClean) {
      fetchMatchBuild(initMidClean).then((res) => {
        demBuildState = { loading: false, ...res };
        const modalEl = document.getElementById('match-modal');
        if (modalEl && (modalEl.classList.contains('open') || modalEl.classList.contains('is-open'))) {
          renderModal();
    const mmEl = document.getElementById('match-modal');
    if (mmEl && window.DC_I18N && DC.state && DC.state.lang && DC.state.lang !== 'zh') {
      window.DC_I18N.translateDom(mmEl);
    }
        }
      });
    }
  }

  async function openRunReportById(matchIdOrKey, focusAccountId = null) {
    const key = String(matchIdOrKey || '').trim();
    if (!key) return;
    const findIdx = (run) => {
      if (!focusAccountId || !run || !Array.isArray(run.squad)) return 0;
      const idx = run.squad.findIndex((p) => Number(p.account_id) === Number(focusAccountId));
      return idx >= 0 ? idx : 0;
    };
    if (runCache.has(key)) {
      const r = runCache.get(key);
      openRunReport(r, findIdx(r));
      return;
    }
    const cleanId = key.replace(/\D/g, '');
    if (cleanId && runCache.has(cleanId)) {
      const r = runCache.get(cleanId);
      openRunReport(r, findIdx(r));
      return;
    }
    if (!/^\d{8,12}$/.test(cleanId)) {
      DC.toast('无效的对局 ID', 'warn');
      return;
    }
    DC.toast(`正在加载对局 #${cleanId} 战报…`, 'info', 2000);
    try {
      const res = await DC.apiPost('/api/runs/by-ids', { match_ids: [cleanId] });
      if (res && Array.isArray(res.runs) && res.runs.length) {
        cacheRun(res.runs[0]);
        openRunReport(res.runs[0], findIdx(res.runs[0]));
        return;
      }
      // Not in D1 yet -> auto-import on the fly from OpenDota!
      let odMatch = null;
      try {
        odMatch = await DC.fetchOpenDota(`/matches/${cleanId}`, 12000);
      } catch { /* fallback */ }
      const imp = await DC.apiPost('/api/import', { match_id: cleanId, od_match: odMatch }, 18000);
      if (imp && imp.run) {
        cacheRun(imp.run);
        openRunReport(imp.run, findIdx(imp.run));
      } else {
        DC.toast('未在榜单或 OpenDota 中找到该对局', 'warn');
      }
    } catch (err) {
      DC.toast(`加载战报失败：${err && err.message ? err.message : String(err)}`, 'error');
    }
  }

  // ==========================================================================
  // VIEW 1: #/leaderboard — Global Difficulty-Classified Leaderboard
  // ==========================================================================
  const lbState = {
    sort: 'diff', // diff | speed | dmg | boss_dmg | heal | recent
    diffBucket: 'verified', // verified | 1-3 | 4-5 | 6-9 | 10plus | all | unknown | '' (when diffExact set)
    diffExact: '', // e.g. '8', '20', '21'
    diffCounts: null,
    hero: '',
    boss: '',
    parsedOnly: false,
    q: '',
    page: 1,
    limit: 25,
    total: 0,
    globalTotal: 0,
    parsedTotal: 0,
    aghanimTotal: 0,
    runs: [],
    loading: false,
    error: '',
    championsLoaded: false,
    champions: {
      maxDiff: null,
      maxDiffParsed: null,
      fastest: null,
      aghanim: null,
      maxBossDmg: null,
      maxHeal: null,
    },
    importMatchId: '',
    importDiff: '',
    importing: false,
    importStatus: '',
    showBenchmarks: true,
    showProHall: true,
    proRegion: 'all', // all | cn | intl
    proExpanded: false,
    calcDiff: '',
  };

  function evalDifficultyPercentile(diffNum) {
    const pp = DC.meta && DC.meta.player_percentiles;
    const rawD = Math.floor(Number(diffNum || 0));
    if (!pp || !pp.total_players || !pp.cum_by_diff || rawD < 1) return null;
    const maxD = Number(pp.max_diff || 0);
    const d = maxD > 0 ? Math.min(maxD, rawD) : rawD;
    const total = Number(pp.total_players);
    const cumMap = pp.cum_by_diff;
    let cnt = 0;
    if (cumMap[String(d)] !== undefined) {
      cnt = Number(cumMap[String(d)]);
    } else {
      const keys = Object.keys(cumMap).map(Number).filter((k) => !Number.isNaN(k)).sort((a, b) => a - b);
      const nextKey = keys.find((k) => k >= d);
      cnt = nextKey !== undefined ? Number(cumMap[String(nextKey)]) : 1;
    }
    const topPct = Math.max(0.001, (cnt / total) * 100);
    const beatPct = Math.max(0, Math.min(99.999, 100 - topPct));
    let tierName = '🌱 迷乱冒险家';
    let color = '#94a3b8';
    if (topPct <= 0.1) { tierName = '👑 神话冠绝 · 前 0.1%'; color = '#fb7185'; }
    else if (topPct <= 0.5) { tierName = '🔥 宗师冲层 · 前 0.5%'; color = '#fb923c'; }
    else if (topPct <= 1.0) { tierName = '💎 大师顶尖 · 前 1%'; color = '#c084fc'; }
    else if (topPct <= 5.0) { tierName = '🥇 精英高手 · 前 5%'; color = '#fbbf24'; }
    else if (topPct <= 10.0) { tierName = '🥈 进阶高手 · 前 10%'; color = '#38bdf8'; }
    else if (topPct <= 25.0) { tierName = '🥉 疯魔入门 · 前 25%'; color = '#34d399'; }
    const fmtTop = topPct < 0.1 ? topPct.toFixed(3) : (topPct < 1 ? topPct.toFixed(2) : topPct.toFixed(1));
    const fmtBeat = beatPct >= 99.9 ? beatPct.toFixed(3) : (beatPct >= 99 ? beatPct.toFixed(2) : beatPct.toFixed(1));
    let nextMilestone = null;
    if (Array.isArray(pp.cutoffs) && pp.cutoffs.length) {
      const sortedCuts = pp.cutoffs.slice().sort((a, b) => Number(a.diff || 0) - Number(b.diff || 0));
      const nxt = sortedCuts.find((c) => Number(c.diff || 0) > d);
      if (nxt) {
        nextMilestone = { diff: Number(nxt.diff), gap: Number(nxt.diff) - d, label: nxt.label || `前 ${nxt.pct}%` };
      }
    }
    return { diff: d, players: cnt, total, topPct, beatPct, fmtTop, fmtBeat, tierName, color, nextMilestone };
  }
  if (window.DC) DC.evalDifficultyPercentile = evalDifficultyPercentile;

  function renderCalcResultHtml(rawDiff) {
    const calcRes = rawDiff ? evalDifficultyPercentile(rawDiff) : null;
    if (!calcRes) {
      return '<span class="text-muted" style="font-size:11.5px">例如：难 10 ≈ 前 6.0% · 难 20 ≈ 前 1.0% · 难 36 ≈ 前 0.09%</span>';
    }
    return `
      <span class="lb-cutoff-calc-res tabular" style="border-color:${calcRes.color}66;color:${calcRes.color}">
        ${calcRes.tierName} · 难 ${calcRes.diff} 已超越全服 <strong>${calcRes.fmtBeat}%</strong> 玩家（前 ${calcRes.fmtTop}% · 排前 ${DC.fmtNum(calcRes.players)} 名）
      </span>
    `;
  }

  function renderRankCutoffsCard() {
    const pp = DC.meta && DC.meta.player_percentiles;
    if (!pp || !pp.cutoffs || !pp.total_players) return '';
    const c = pp.cutoffs;
    const tiles = [
      { key: '25', badge: '🥉 前 25%', label: '疯魔入门', accent: '#34d399', cls: '' },
      { key: '10', badge: '🥈 前 10%', label: '高手线', accent: '#38bdf8', cls: '' },
      { key: '5', badge: '🥇 前 5%', label: '精英线', accent: '#fbbf24', cls: ' is-elite' },
      { key: '1', badge: '💎 前 1%', label: '大师线', accent: '#c084fc', cls: ' is-master' },
      { key: '0.5', badge: '🔥 前 0.5%', label: '宗师线', accent: '#fb923c', cls: ' is-master' },
      { key: '0.1', badge: '👑 前 0.1%', label: '神话线', accent: '#fb7185', cls: ' is-mythic' },
    ].filter((t) => c[t.key]);
    if (!tiles.length) return '';

    return `
      <section class="velvet-card lb-cutoffs-card" id="lb-rank-cutoffs">
        <div class="lb-cutoffs-head">
          <div>
            <h2 class="display-title" style="font-size:16.5px;color:var(--gold-bright)">🏅 迷乱奇境全服高手线 · 实时段位门槛</h2>
            <p class="text-dim" style="margin:3px 0 0;font-size:12px">
              按全库 <strong class="text-gold-bright">${DC.fmtNum(pp.total_players)}</strong> 位独立 Steam 玩家「个人最高录像实证通关难度」实时统计（点击任意段位直接筛榜）
            </p>
          </div>
          <span class="tag-pill text-gold tabular">最高纪录 难 ${pp.max_diff || '—'} · 每小时自动刷新</span>
        </div>

        <div class="lb-cutoffs-grid">
          ${tiles.map((t) => {
            const info = c[t.key];
            const pctNum = Number(info.pct);
            const actualPct = Number.isFinite(pctNum) ? (pctNum < 1 ? pctNum.toFixed(2) : pctNum.toFixed(1)) : '—';
            return `
              <button type="button" class="lb-cutoff-tile${t.cls}" data-lb-diff="${DC.esc(String(info.diff))}" title="点击查看 难 ${info.diff} 实证通关战报">
                <div class="lb-cutoff-top">
                  <span style="color:${t.accent}">${t.badge}</span>
                  <span class="text-muted">${t.label}</span>
                </div>
                <div class="lb-cutoff-diff tabular">难 ${info.diff}+</div>
                <div class="lb-cutoff-meta tabular">仅 ${DC.fmtNum(info.players)} 人 · 前 ${actualPct}%</div>
              </button>
            `;
          }).join('')}
        </div>

        <div class="lb-cutoff-calc">
          <div class="lb-cutoff-calc-form">
            <span class="text-dim" style="font-weight:700">🎯 测测我的段位：</span>
            <input type="text" inputmode="numeric" id="lb-calc-diff" class="dc-input" maxlength="3" value="${DC.esc(lbState.calcDiff)}" placeholder="输入你的最高通关难度（如 20）" style="width:205px;padding:5px 10px;font-size:12px">
            <span id="lb-calc-out">${renderCalcResultHtml(lbState.calcDiff)}</span>
          </div>
          <span class="text-muted" style="font-size:11px">注：高难全量追踪、低难抽样，含未入库休闲玩家的真实含金量更高</span>
        </div>
      </section>
    `;
  }

  let lbContainer = null;
  let lbSearchTimer = null;

  function normalizeDiffBucket(raw) {
    const s = String(raw || '').trim().toLowerCase();
    if (!s) return 'verified';
    if (s === '10+' || s === '10 ' || s === '10plus' || s === '10') return '10plus';
    if (['verified', '1-3', '4-5', '6-9', 'all', 'unknown'].includes(s)) return s;
    return 'verified';
  }

  function getEffectiveDiffCounts() {
    const fallback = (DC.meta && DC.meta.d1_counts && DC.meta.d1_counts.diff_counts) || null;
    const src = lbState.diffCounts || fallback || {};
    return {
      verified_total: Number(src.verified_total || 0),
      unknown_total: Number(src.unknown_total || 0),
      by_diff: (src.by_diff && typeof src.by_diff === 'object') ? src.by_diff : {},
      buckets: (src.buckets && typeof src.buckets === 'object') ? src.buckets : { '1-3': 0, '4-5': 0, '6-9': 0, '10+': 0 },
    };
  }

  function syncLeaderboardUrl() {
    if (DC.state.route !== 'leaderboard') return;
    const qp = [];
    if (lbState.boss) qp.push(`boss=${encodeURIComponent(lbState.boss)}`);
    if (lbState.diffExact) {
      qp.push(`diff=${encodeURIComponent(lbState.diffExact)}`);
    } else if (lbState.diffBucket && lbState.diffBucket !== 'verified') {
      qp.push(`diff_bucket=${encodeURIComponent(lbState.diffBucket)}`);
    }
    const nextHash = qp.length ? `#/leaderboard?${qp.join('&')}` : '#/leaderboard';
    if (window.location.hash !== nextHash) {
      try { window.history.replaceState(null, '', nextHash); } catch { /* ignore */ }
    }
  }

  async function fetchChampionsOnce() {
    if (lbState.championsLoaded) return;
    lbState.championsLoaded = true;
    try {
      const [topDiffRes, spRes, aghRes, bdmgRes, healRes] = await Promise.allSettled([
        DC.apiGet('/api/runs?diff_bucket=verified&sort=diff&limit=3'),
        DC.apiGet('/api/runs?sort=speed&limit=1'),
        DC.apiGet('/api/runs?boss=aghanim&limit=1'),
        DC.apiGet('/api/runs?sort=boss_dmg&limit=1'),
        DC.apiGet('/api/runs?sort=heal&limit=1'),
      ]);
      const pick = (r) => (r.status === 'fulfilled' && r.value && r.value.runs && r.value.runs[0]) || null;
      const topRuns = (topDiffRes.status === 'fulfilled' && topDiffRes.value && Array.isArray(topDiffRes.value.runs)) ? topDiffRes.value.runs : [];
      lbState.champions.maxDiff = topRuns[0] || null;
      lbState.champions.maxDiffParsed = topRuns.find((r) => r && r.parsed) || topRuns[1] || null;
      lbState.champions.fastest = pick(spRes);
      lbState.champions.aghanim = pick(aghRes);
      if (aghRes.status === 'fulfilled' && aghRes.value && aghRes.value.total) {
        lbState.aghanimTotal = Number(aghRes.value.total);
      }
      lbState.champions.maxBossDmg = pick(bdmgRes);
      lbState.champions.maxHeal = pick(healRes);
      if (topDiffRes.status === 'fulfilled' && topDiffRes.value && topDiffRes.value.diff_counts && !lbState.diffCounts) {
        lbState.diffCounts = topDiffRes.value.diff_counts;
      }
      Object.values(lbState.champions).forEach(cacheRun);
      if (lbContainer && DC.state.route === 'leaderboard') renderLeaderboardDOM();
    } catch { /* non-fatal */ }
  }

  let lbReqSeq = 0;

  async function fetchLeaderboardRuns() {
    const seq = ++lbReqSeq;
    lbState.loading = true;
    lbState.error = '';
    if (lbContainer) renderLeaderboardDOM();

    const sp = new URLSearchParams();
    sp.set('limit', String(lbState.limit));
    sp.set('offset', String((lbState.page - 1) * lbState.limit));
    sp.set('sort', lbState.sort);
    if (lbState.diffExact) {
      sp.set('diff', String(lbState.diffExact));
    } else if (lbState.diffBucket) {
      const apiBucket = lbState.diffBucket === '10+' ? '10plus' : lbState.diffBucket;
      sp.set('diff_bucket', apiBucket);
    }
    if (lbState.hero) sp.set('hero', lbState.hero);
    if (lbState.boss) sp.set('boss', lbState.boss);
    if (lbState.parsedOnly) sp.set('parsed', '1');
    if (lbState.q.trim()) sp.set('q', lbState.q.trim());

    try {
      const res = await DC.apiGet(`/api/runs?${sp.toString()}`, 14000);
      if (seq !== lbReqSeq) return;
      lbState.runs = Array.isArray(res.runs) ? res.runs : [];
      if (res.player_countries && typeof res.player_countries === 'object') {
        Object.entries(res.player_countries).forEach(([k, v]) => {
          steamCountryCache[String(k)] = String(v || '').toLowerCase();
        });
      }
      lbState.runs.forEach(cacheRun);
      lbState.total = Number(res.total || 0);
      lbState.globalTotal = Number(res.global_total || lbState.total);
      lbState.parsedTotal = Number(res.parsed_total || 0);
      lbState.aghanimTotal = Number(res.aghanim_total || lbState.aghanimTotal || 0);
      if (res.diff_counts && typeof res.diff_counts === 'object') {
        lbState.diffCounts = res.diff_counts;
      }
    } catch (err) {
      if (seq !== lbReqSeq) return;
      lbState.error = err && err.message ? err.message : '加载榜单失败';
    } finally {
      if (seq !== lbReqSeq) return;
      lbState.loading = false;
      if (lbContainer && DC.state.route === 'leaderboard') renderLeaderboardDOM();
    }
  }

  let analyzePollTimer = null;

  async function handleImportMatch(overrideId = '') {
    const rawId = String(overrideId || lbState.importMatchId || '').replace(/\D/g, '');
    if (!/^\d{8,12}$/.test(rawId) || Number(rawId) < MIN_MIDWAY_MATCH_ID) {
      DC.toast('请输入正确的 10 位迷乱奇境录像编号（90 亿以上纯数字，如 9144153853）', 'warn', 4200);
      return;
    }
    if (analyzePollTimer) {
      clearTimeout(analyzePollTimer);
      analyzePollTimer = null;
    }
    lbState.importMatchId = rawId;
    lbState.importing = true;
    lbState.importStatus = `⏳ 正在查询云端数据库并启动 #${rawId} 官方 .dem 实况解包…`;
    renderLeaderboardDOM();

    const finishWithReport = (runObj, buildObj, noteTxt, addedToLb) => {
      if (buildObj) {
        matchBuildCache.set(rawId, { ok: true, has_build: true, build: buildObj });
      }
      if (runObj) {
        cacheRun(runObj);
        lbState.lastAnalyzedRun = runObj;
      }
      lbState.importing = false;
      lbState.importStatus = `✅ ${noteTxt || `对局 #${rawId} 官方 .dem 解包完成！`}`;
      renderLeaderboardDOM();
      DC.toast(noteTxt || `对局 #${rawId} 官方 .dem 深度战报已就绪！`, 'success', 4500);
      if (runObj) openRunReport(runObj);
      if (addedToLb) {
        lbState.page = 1;
        fetchLeaderboardRuns();
      }
    };

    try {
      const res = await DC.apiPost(`/api/match/${rawId}/analyze`, {}, 20000);
      if (!res || !res.ok) {
        throw new Error((res && (res.error || res.note)) || '启动录像分析失败');
      }

      if (res.status === 'done' && res.run) {
        finishWithReport(res.run, res.build, res.note, res.added_to_leaderboard);
        return;
      }

      if (res.status === 'pending_parse') {
        lbState.importing = false;
        lbState.importStatus = `⏳ ${res.note || 'OpenDota 正在排队解析该录像，请约 1 分钟后再试。'}`;
        renderLeaderboardDOM();
        DC.toast(res.note || 'OpenDota 正在排队解析该录像', 'info', 4500);
        return;
      }

      // Live polling every 5s while GitHub Actions unpacks official .dem (~15-40s)
      const startedAt = Date.now();
      lbState.importStatus = `🔬 ${res.note || `正在云端解包 #${rawId} 官方 .dem 录像（预计 15–40 秒）…`}`;
      renderLeaderboardDOM();

      let polls = 0;
      const pollOnce = async () => {
        polls += 1;
        const elapsed = Math.round((Date.now() - startedAt) / 1000);
        try {
          const st = await DC.apiGet(`/api/match/${rawId}/analyze-status`, 12000);
          if (st && st.status === 'done' && st.run) {
            finishWithReport(st.run, st.build, st.note, st.added_to_leaderboard);
            return;
          }
          if (st && st.status === 'pending_parse') {
            lbState.importing = false;
            lbState.importStatus = `⏳ ${st.note || `已为 #${rawId} 提交 OpenDota 解析排队，请约 1–2 分钟后再点「深度分析」即可解包！`}`;
            renderLeaderboardDOM();
            DC.toast(lbState.importStatus, 'info', 5200);
            return;
          }
          if (st && st.status === 'error') {
            lbState.importing = false;
            lbState.importStatus = `❌ ${st.note || '录像分析失败，请确认编号是否正确。'}`;
            renderLeaderboardDOM();
            DC.toast(st.note || '录像分析失败', 'error', 5200);
            return;
          }
        } catch {
          // transient poll failure, keep polling
        }

        if (polls >= 30) {
          lbState.importing = false;
          lbState.importStatus = `⏳ 云端解包耗时较长（已等 ${elapsed}s），稍后重新点一次「深度分析」即可直接读取结果。`;
          renderLeaderboardDOM();
          return;
        }
        lbState.importStatus = `🔬 正在云端解包 #${rawId} 官方 .dem 录像（已用 ${elapsed}s · 预计 15–40 秒，自动核验难度/纪念品/强化宝石）…`;
        renderLeaderboardDOM();
        analyzePollTimer = setTimeout(pollOnce, 5000);
      };

      analyzePollTimer = setTimeout(pollOnce, 6000);
    } catch (err) {
      lbState.importing = false;
      lbState.importStatus = `❌ 分析失败：${err && err.message ? err.message : String(err)}`;
      renderLeaderboardDOM();
      DC.toast(`分析失败：${err && err.message ? err.message : String(err)}`, 'error', 4800);
    }
  }

  function renderChampionsHall() {
    const topBench = CURATED_BENCHMARKS[0];
    const metaCounts = (DC.meta && DC.meta.d1_counts) || {};
    const metaFastest = DC.meta && Array.isArray(DC.meta.speedruns) && DC.meta.speedruns[0];
    const liveTop = lbState.champions.maxDiff;
    const liveTopParsed = lbState.champions.maxDiffParsed;
    const liveFastest = lbState.champions.fastest;
    const fastTime = (liveFastest && liveFastest.clearTimeStr) || (metaFastest && metaFastest.duration_str) || '20:26';
    const fastId = (liveFastest && liveFastest.match_id) || (metaFastest && metaFastest.match_id) || '';
    const fastHeroes = (liveFastest && liveFastest.squad) || (metaFastest && metaFastest.slugs) || [];
    const fastDiffTxt = liveFastest && Number(liveFastest.difficulty) > 0 ? `难 ${liveFastest.difficulty}${liveFastest.diffVerified ? ' ✓' : ''} · ` : '';

    const agh = lbState.champions.aghanim;
    const aghTotal = lbState.aghanimTotal || Number(metaCounts.aghanim_runs || 3);
    const maxBoss = lbState.champions.maxBossDmg;
    const maxHeal = lbState.champions.maxHeal;
    const topDiffNum = (liveTop && Number(liveTop.difficulty)) || Number(metaCounts.max_difficulty || 21);

    const cards = [
      {
        flag: 'art/ui/flag_gold.png',
        kicker: '最高难度（实证）· LIVE D1',
        val: `难 ${topDiffNum} ✓`,
        subHtml: liveTop
          ? `<span data-no-i18n>${DC.esc(DC.cleanName(liveTop.author))}</span> · #${DC.esc(liveTop.match_id)} · ${DC.esc(liveTop.clearTimeStr)}${liveTopParsed && liveTopParsed.match_id !== liveTop.match_id ? ` · 难${liveTopParsed.difficulty}已深解析` : ''}`
          : '录像精校实证最高通关',
        heroes: liveTop ? liveTop.squad : [],
        cls: 'is-gold',
        openId: liveTop ? liveTop.match_id : '9139140741',
        badge: 'D1 实证 #1',
      },
      {
        flag: 'art/ui/flag_gold.png',
        kicker: '难 25 世界纪录基准',
        val: '难 25',
        subHtml: `<span data-no-i18n>${DC.esc(String((DC.state && DC.state.lang) || 'zh').toLowerCase().startsWith('zh') ? topBench.author : String(topBench.author || '').replace(/\s*车队[（(]国服[）)]/g, ' Squad (CN)').replace(/\s*车队/g, ' Squad'))}</span> · ${DC.esc(topBench.clearTimeStr)} · 木偶王 ${DC.esc(topBench.bossTimeStr)}`,
        heroes: topBench.squad,
        cls: 'is-gold',
        openId: topBench.id,
        badge: '世界纪录基准',
      },
      {
        flag: 'art/ui/flag_gold.png',
        kicker: '全服最快通关 · 极速竞速',
        val: fastTime,
        sub: fastId ? `${fastDiffTxt}对局 #${fastId} · 点击查看完整 4 人战报` : '实时竞速记录',
        heroes: fastHeroes,
        cls: 'is-gold',
        openId: fastId,
        badge: 'LIVE 速通 #1',
      },
      {
        flag: 'art/ui/flag_red.png',
        kicker: `隐藏关阿哈利姆 (${DC.fmtNum(aghTotal)} 局)`,
        val: agh ? (Number(agh.difficulty) > 0 ? `难 ${agh.difficulty}${agh.diffVerified ? ' ✓' : ''} · ${agh.clearTimeStr}` : agh.clearTimeStr) : '最高难 8',
        subHtml: agh ? `<span data-no-i18n>${DC.esc(DC.cleanName(agh.author))}</span> · 真Boss伤 ${DC.esc(DC.fmtCompact(agh.totalBossDmg))}` : '难6+ 阿哈利姆隐藏终局',
        heroes: agh ? agh.squad : [],
        cls: 'is-crimson',
        openId: agh ? agh.match_id : '',
        badge: `隐藏终局 · ${DC.fmtNum(aghTotal)}局`,
      },
      {
        flag: 'art/ui/flag_bronze.png',
        kicker: '最高真 Boss 伤 · 本体统计',
        val: maxBoss && maxBoss.totalBossDmg > 0 ? DC.fmtCompact(maxBoss.totalBossDmg) : (metaCounts.max_boss_damage ? DC.fmtCompact(metaCounts.max_boss_damage) : '98.1万'),
        subHtml: maxBoss
          ? `${Number(maxBoss.difficulty) > 0 ? `难 ${maxBoss.difficulty}${maxBoss.diffVerified ? ' ✓' : ''} · ` : ''}<span data-no-i18n>${DC.esc(DC.cleanName(maxBoss.author))}</span> · #${DC.esc(maxBoss.match_id)}`
          : '难 20 · #9139059019 深度实证',
        heroes: maxBoss ? maxBoss.squad : [],
        cls: '',
        openId: maxBoss ? maxBoss.match_id : '9139059019',
        badge: '真Boss伤 #1',
      },
      {
        flag: 'art/ui/flag_silver.png',
        kicker: '最高全队治疗量',
        val: maxHeal && maxHeal.totalHealing > 0 ? DC.fmtCompact(maxHeal.totalHealing) : '加载中…',
        subHtml: maxHeal
          ? `${Number(maxHeal.difficulty) > 0 ? `难 ${maxHeal.difficulty}${maxHeal.diffVerified ? ' ✓' : ''} · ` : ''}<span data-no-i18n>${DC.esc(DC.cleanName(maxHeal.author))}</span> · ${DC.esc(maxHeal.clearTimeStr)}`
          : 'D1 实测最高团队治疗',
        heroes: maxHeal ? maxHeal.squad : [],
        cls: '',
        openId: maxHeal ? maxHeal.match_id : '',
        badge: 'LIVE 治疗 #1',
      },
    ];

    return `
      <div class="lb-champ-grid">
        ${cards.map((c) => `
          <button type="button" class="lb-champ-card ${c.cls}" data-lb-open="${DC.esc(c.openId || '')}">
            <div class="lb-champ-head">
              <span class="lb-champ-kicker">
                <img class="lb-flag-ico" src="${DC.esc(c.flag)}" alt="">
                <span>${DC.esc(c.kicker)}</span>
              </span>
              <span class="tag-pill text-gold" style="font-size:10px;white-space:nowrap;flex-shrink:0">${DC.esc(c.badge)}</span>
            </div>
            <div class="lb-champ-val">${DC.esc(c.val)}</div>
            <div class="lb-champ-foot">
              <span class="lb-champ-sub text-dim">${c.subHtml || DC.esc(c.sub)}</span>
              ${renderHeroMiniAvatars(c.heroes)}
            </div>
          </button>
        `).join('')}
      </div>
    `;
  }

  function renderDifficultyFilterBar(totalGlobal) {
    const dc = getEffectiveDiffCounts();
    const verifiedTotal = dc.verified_total;
    const unknownTotal = dc.unknown_total;
    const buckets = dc.buckets || {};
    const byDiff = dc.by_diff || {};

    const bucketDefs = [
      { key: 'verified', label: '✓ 全部已定级', count: verifiedTotal },
      { key: '1-3', label: '难1–难3', count: Number(buckets['1-3'] || 0) },
      { key: '4-5', label: '难4–难5', count: Number(buckets['4-5'] || 0) },
      { key: '6-9', label: '难6–难9', count: Number(buckets['6-9'] || 0) },
      { key: '10plus', label: '难10+', count: Number(buckets['10+'] || 0) },
      { key: 'all', label: '全部入库', count: totalGlobal },
      { key: 'unknown', label: '未定级', count: unknownTotal },
    ];

    const exactEntries = Object.entries(byDiff)
      .map(([d, cnt]) => [Number(d), Number(cnt)])
      .filter(([d, cnt]) => d > 0 && cnt > 0)
      .sort((a, b) => b[0] - a[0]);

    return `
      <div class="theater-frame lb-diff-bar">
        <div class="lb-diff-row">
          <span class="lb-diff-row-label">🏔️ 难度分档</span>
          <div class="lb-diff-pills" role="group" aria-label="按难度分档筛选">
            ${bucketDefs.map((b) => {
              const active = !lbState.diffExact && lbState.diffBucket === b.key;
              return `<button type="button" class="lb-diff-pill${active ? ' is-active' : ''}" data-lb-bucket="${DC.esc(b.key)}">${DC.esc(b.label)} <span class="cnt">(${DC.fmtNum(b.count)})</span></button>`;
            }).join('')}
          </div>
        </div>
        ${exactEntries.length ? `
          <div class="lb-diff-row">
            <span class="lb-diff-row-label">🎯 精确单难度</span>
            <div class="lb-diff-pills" role="group" aria-label="按精确单难度筛选">
              ${exactEntries.map(([d, cnt]) => {
                const active = lbState.diffExact === String(d);
                return `<button type="button" class="lb-diff-pill is-exact${active ? ' is-active' : ''}" data-lb-diff="${d}">难${d} <span class="cnt">(${DC.fmtNum(cnt)})</span></button>`;
              }).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderScopeSummaryBanner(totalGlobal) {
    const dc = getEffectiveDiffCounts();
    const verifiedTotal = dc.verified_total;
    const unknownTotal = dc.unknown_total;
    const buckets = dc.buckets || {};
    const byDiff = dc.by_diff || {};
    const diffNums = Object.keys(byDiff).map(Number).filter((n) => n > 0).sort((a, b) => a - b);
    const minD = diffNums.length ? diffNums[0] : 2;
    const maxD = diffNums.length ? diffNums[diffNums.length - 1] : 21;
    const hasExtraFilters = Boolean(lbState.hero || lbState.boss || lbState.parsedOnly || lbState.q.trim());

    let scopeHtml = '';
    let metaHref = '#/meta';
    let metaBtnLabel = '去大数据看本难度统计 →';

    if (lbState.diffExact) {
      const exactCount = Number(byDiff[String(lbState.diffExact)] || lbState.total || 0);
      scopeHtml = `当前显示：<span class="text-gold-bright">难 ${DC.esc(lbState.diffExact)} 录像实证通关</span>（共 ${DC.fmtNum(exactCount)} 局${hasExtraFilters ? ` · 筛选命中 ${DC.fmtNum(lbState.total)} 局` : ''} · Boss 伤害仅统计真 Boss 本体）`;
      metaHref = `#/meta?diff=${encodeURIComponent(lbState.diffExact)}`;
    } else if (lbState.diffBucket === 'verified') {
      scopeHtml = `当前显示：<span class="text-gold-bright">全部录像实证定级</span>（共 ${DC.fmtNum(verifiedTotal || lbState.total)} 局 · 覆盖难${minD}–难${maxD}${hasExtraFilters ? ` · 筛选命中 ${DC.fmtNum(lbState.total)} 局` : ''} · 另有 ${DC.fmtNum(unknownTotal)} 局未定级战绩可切换查看）`;
      metaHref = '#/meta';
    } else if (['1-3', '4-5', '6-9', '10plus'].includes(lbState.diffBucket)) {
      const bLabelMap = { '1-3': '难1–难3', '4-5': '难4–难5', '6-9': '难6–难9', '10plus': '难10+' };
      const bApiKey = lbState.diffBucket === '10plus' ? '10+' : lbState.diffBucket;
      const bCount = Number(buckets[bApiKey] || lbState.total || 0);
      scopeHtml = `当前显示：<span class="text-gold-bright">${bLabelMap[lbState.diffBucket]} 录像实证通关</span>（共 ${DC.fmtNum(bCount)} 局${hasExtraFilters ? ` · 筛选命中 ${DC.fmtNum(lbState.total)} 局` : ''} · Boss 伤害仅统计真 Boss 本体）`;
      metaHref = `#/meta?bucket=${encodeURIComponent(bApiKey)}`;
    } else if (lbState.diffBucket === 'unknown') {
      scopeHtml = `当前显示：<span class="text-gold-bright">未定级实测胜局</span>（共 ${DC.fmtNum(unknownTotal || lbState.total)} 局${hasExtraFilters ? ` · 筛选命中 ${DC.fmtNum(lbState.total)} 局` : ''} · 尚未完成录像难度定级）`;
      metaHref = '#/meta';
      metaBtnLabel = '去大数据看已定级统计 →';
    } else {
      scopeHtml = `当前显示：<span class="text-gold-bright">全部入库实测战绩</span>（共 ${DC.fmtNum(totalGlobal)} 局 · 含 ${DC.fmtNum(verifiedTotal)} 局录像定级与 ${DC.fmtNum(unknownTotal)} 局未定级${hasExtraFilters ? ` · 筛选命中 ${DC.fmtNum(lbState.total)} 局` : ''}）`;
      metaHref = '#/meta';
      metaBtnLabel = '去大数据看全难度统计 →';
    }

    return `
      <div class="lb-scope-banner">
        <div>
          <div class="lb-scope-text">📊 ${scopeHtml}</div>
          <div class="text-muted" style="font-size:11.5px;margin-top:4px">🌐 国籍说明：职业选手采用 Liquipedia 认证国籍，普通玩家按 Steam 资料所属国籍展示，未公开则显示 🌍 全球</div>
        </div>
        <div class="lb-scope-actions">
          ${lbState.diffExact || lbState.diffBucket !== 'verified' ? '<button type="button" class="btn-ghost btn-xs" data-lb-bucket="verified">↩ 返回全部已定级</button>' : ''}
          <a href="${metaHref}" class="btn-gold btn-xs" style="white-space:nowrap">${metaBtnLabel}</a>
        </div>
      </div>
    `;
  }

  function renderLeaderboardModeSwitcher(activeMode) {
    const proLb = DC.proLb;
    const verifiedPros = proLb ? Number(proLb.verified_pros || 0) : 0;
    const maxProDiff = proLb ? Number(proLb.max_pro_diff || 0) : 0;
    const totalPros = (proLb && proLb.total_pros) || (DC.proList && DC.proList.length) || 506;
    const proBadgeTxt = verifiedPros > 0
      ? `${verifiedPros}人实证 · 最高难${maxProDiff}`
      : `${totalPros}位职业`;
    const isAghMode = activeMode === 'global' && lbState.boss === 'aghanim';
    const isGlobalOnly = activeMode === 'global' && lbState.boss !== 'aghanim';
    const aghCnt = lbState.aghanimTotal || Number((DC.meta && DC.meta.d1_counts && DC.meta.d1_counts.aghanim_runs) || 0);
    return `
      <div class="lb-mode-switcher" role="tablist" aria-label="排行榜切换">
        <a href="#/leaderboard" class="lb-mode-tab${isGlobalOnly ? ' is-active' : ''}" data-lb-boss-tab="" role="tab" aria-selected="${isGlobalOnly ? 'true' : 'false'}">
          <span>🏆 全球难度总榜</span>
          <span class="lb-mode-pill">全服含职业</span>
        </a>
        <a href="#/leaderboard?boss=aghanim" class="lb-mode-tab${isAghMode ? ' is-active' : ''}" data-lb-boss-tab="aghanim" role="tab" aria-selected="${isAghMode ? 'true' : 'false'}" style="border-color:${isAghMode ? 'rgba(192,132,252,0.75)' : 'rgba(192,132,252,0.32)'}">
          <span>🔮 阿哈利姆隐藏关榜</span>
          <span class="lb-mode-pill">${aghCnt > 0 ? `${DC.fmtNum(aghCnt)} 局` : '隐藏终局'}</span>
        </a>
        <a href="#/pro" class="lb-mode-tab is-pro${activeMode === 'pro' ? ' is-active' : ''}" role="tab" aria-selected="${activeMode === 'pro' ? 'true' : 'false'}">
          <span>🌟 职业选手 & 主播榜</span>
          <span class="lb-mode-pill">${DC.esc(proBadgeTxt)}</span>
        </a>
      </div>
    `;
  }

  function renderProPlayersHall() {
    const proLb = DC.proLb;
    const topPlayers = (proLb && Array.isArray(proLb.players)) ? proLb.players.filter((p) => p.max_win_diff > 0).slice(0, 4) : [];
    const totalPros = (proLb && proLb.total_pros) || (DC.proList || []).length;
    const verifiedPros = (proLb && proLb.verified_pros) || 0;
    const activePros = (proLb && proLb.active_pros) || (DC.proList || []).filter((p) => Number(p.midway_games || 0) > 0).length;
    if (!totalPros && !topPlayers.length) return '';

    const topPills = topPlayers.length
      ? topPlayers.map((p, idx) => {
          const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
          const tag = p.team_tag ? `[${p.team_tag}] ` : '';
          return `<a href="#/player?id=${DC.esc(p.account_id)}" class="tag-pill" style="text-decoration:none;color:#fef08a;border-color:rgba(250,204,21,0.48);background:rgba(180,83,9,0.24)">${medal} <span data-no-i18n>${DC.esc(tag + p.name)}</span> · <strong>难${p.max_win_diff} ✓</strong></a>`;
        }).join('')
      : `<span class="tag-pill text-emerald">已收录 ${DC.fmtNum(totalPros)} 位 Liquipedia 职业 ID · ${activePros} 位近期实玩迷乱</span>`;

    return `
      <div class="theater-frame lb-bench-strip" style="margin-bottom:14px;border-color:rgba(250,204,21,0.48);background:linear-gradient(135deg,rgba(64,42,16,0.34),rgba(18,12,32,0.92))">
        <div class="flex-between" style="flex-wrap:wrap;gap:10px">
          <div class="flex-wrap" style="gap:8px;align-items:center">
            <strong class="display-title text-gold-bright" style="font-size:15px">🌟 Liquipedia 职业选手榜</strong>
            ${topPills}
            ${verifiedPros > 0 ? `<span class="text-dim" style="font-size:12px">已实证 ${verifiedPros} 位职业选手（同步计入全球榜与大数据）</span>` : ''}
          </div>
          <a href="#/pro" class="btn-gold btn-sm" style="text-decoration:none;white-space:nowrap">🌟 查看完整职业排名榜 →</a>
        </div>
      </div>
    `;
  }

  function renderBenchmarksStrip() {
    return `
      <div class="theater-frame lb-bench-strip">
        <div class="flex-between" style="flex-wrap:wrap;gap:8px">
          <div class="flex-wrap">
            <img class="lb-flag-ico" src="art/ui/flag_gold.png" alt="">
            <strong class="display-title text-gold-bright" style="font-size:15px">👑 世界纪录基准殿堂（难 25 / 难 24 / 难 23 / 难 22 核验抄作业）</strong>
            <span class="tag-pill text-amber">世界纪录基准</span>
          </div>
          <button type="button" class="btn-ghost btn-xs" data-lb-action="toggle-bench">${lbState.showBenchmarks ? '收起' : '展开 4 套顶配战报'}</button>
        </div>
        ${lbState.showBenchmarks ? `
          <div class="lb-bench-grid">
            ${CURATED_BENCHMARKS.map((b) => `
              <button type="button" class="lb-bench-card" data-lb-open="${DC.esc(b.id)}">
                <div class="flex-between">
                  <span class="lb-diff-gold">难 ${b.difficulty}</span>
                  <span class="text-muted tabular" style="font-size:11px">⏱ ${DC.esc(b.clearTimeStr)} · Boss ${DC.esc(b.bossTimeStr)}</span>
                </div>
                <div style="font-size:12.5px;font-weight:700;color:var(--text);line-height:1.3">${DC.esc(b.title)}</div>
                <div class="flex-between" style="margin-top:auto;padding-top:4px">
                  ${renderHeroMiniAvatars(b.squad)}
                  <span class="text-gold" style="font-size:11px;font-weight:700">详情 →</span>
                </div>
              </button>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderPagination() {
    const totalPages = Math.max(1, Math.ceil(lbState.total / lbState.limit));
    const cur = lbState.page;
    const pages = [];
    for (let p = 1; p <= totalPages; p++) {
      if (p === 1 || p === totalPages || Math.abs(p - cur) <= 2) {
        pages.push(p);
      } else if (pages[pages.length - 1] !== '...') {
        pages.push('...');
      }
    }

    return `
      <div class="lb-pagination">
        <div class="text-dim tabular" style="font-size:12.5px">
          第 <strong class="text-gold-bright">${cur}</strong> / ${totalPages} 页 · 共 ${DC.fmtNum(lbState.total)} 条匹配战报（全服库 ${lbState.globalTotal ? DC.fmtNum(lbState.globalTotal) : '—'} 局 · 深度解析 ${lbState.parsedTotal ? DC.fmtNum(lbState.parsedTotal) : '—'} 局）
        </div>
        <div class="lb-page-btns">
          <button type="button" class="btn-ghost btn-xs" data-lb-page="${cur - 1}"${cur <= 1 ? ' disabled' : ''}>← 上一页</button>
          ${pages.map((p) => (p === '...'
            ? '<span class="text-muted" style="padding:0 6px">…</span>'
            : `<button type="button" class="${p === cur ? 'btn-gold' : 'btn-ghost'} btn-xs" data-lb-page="${p}">${p}</button>`)).join('')}
          <button type="button" class="btn-ghost btn-xs" data-lb-page="${cur + 1}"${cur >= totalPages ? ' disabled' : ''}>下一页 →</button>
        </div>
      </div>
    `;
  }

  function saveContainerFocus(root) {
    if (!root) return null;
    const ae = document.activeElement;
    if (!ae || !ae.id || !root.contains(ae)) return null;
    if (ae.tagName !== 'INPUT' && ae.tagName !== 'TEXTAREA') return null;
    return {
      id: ae.id,
      start: typeof ae.selectionStart === 'number' ? ae.selectionStart : null,
      end: typeof ae.selectionEnd === 'number' ? ae.selectionEnd : null,
    };
  }

  function restoreContainerFocus(root, saved) {
    if (!root || !saved || !saved.id) return;
    const next = root.querySelector(`#${saved.id}`);
    if (!next) return;
    try {
      next.focus({ preventScroll: true });
      if (saved.start !== null && typeof next.setSelectionRange === 'function') {
        next.setSelectionRange(saved.start, saved.end !== null ? saved.end : saved.start);
      }
    } catch { /* ignore */ }
  }

  function renderLeaderboardDOM() {
    if (!lbContainer) return;
    const savedFocus = saveContainerFocus(lbContainer);
    const metaCounts = (DC.meta && DC.meta.d1_counts) || {};
    const vp = (DC.meta && DC.meta.verified_progress) || {};
    const totalGlobal = lbState.globalTotal || Number(metaCounts.total_runs || 0);
    const parsedGlobal = lbState.parsedTotal || Number(metaCounts.parsed_runs || 0);
    const diffCounts = getEffectiveDiffCounts();
    const verifiedGlobal = diffCounts.verified_total || Number(metaCounts.verified_runs || vp.total_wins || 0);
    const verifiedLosses = Number(vp.total_losses ?? metaCounts.verified_losses ?? 0);
    const heroesSorted = Object.values(DC.heroBySlug).sort((a, b) => String(a.cn).localeCompare(String(b.cn), 'zh-CN'));

    lbContainer.innerHTML = `
      ${renderLeaderboardModeSwitcher('global')}
      <div class="section-head">
        <div>
          <div class="section-kicker">GLOBAL MADNESS HALL · CLOUDFLARE D1 实时战绩库</div>
          <h1 class="section-title">全球难度竞速榜单 · ${DC.fmtNum(totalGlobal)} 局实测通关殿堂</h1>
          <p class="section-sub">严格按录像精校定级分难度展示（不设难度上限）：默认直出录像实证胜局（${DC.fmtNum(verifiedGlobal)} 局${verifiedLosses > 0 ? ` · 另有 ${DC.fmtNum(verifiedLosses)} 局败局用于大数据真胜率统计` : ''}），实时收录全服最高世界纪录，支持一键复制录像 ID 进游戏观战与任意 4 名队友出装一键导入构筑台。</p>
        </div>
        <div class="flex-wrap">
          <span class="stat-chip text-gold" title="榜单仅展示通关胜局；另有 ${DC.fmtNum(verifiedLosses)} 局录像实证败局纳入大数据页真实胜率统计">✓ 录像实证胜局 ${DC.fmtNum(verifiedGlobal)}${verifiedLosses > 0 ? ` · 另有${DC.fmtNum(verifiedLosses)}败局计入胜率` : ''}</span>
          <span class="stat-chip text-emerald">🔬 深度解析 ${DC.fmtNum(parsedGlobal)}</span>
          <a href="#/player" class="btn-ghost btn-sm">🔎 查个人 Steam 战绩 →</a>
        </div>
      </div>

      <!-- 6-Card Reigning Champions Hall Strip -->
      ${renderChampionsHall()}

      <!-- Liquipedia Dota 2 Pro Players Midway Showcase -->
      ${renderProPlayersHall()}

      <!-- Curated World Record Benchmarks (D25/24/23/22) -->
      ${renderBenchmarksStrip()}

      <!-- Live Global Difficulty Percentile Cutoffs (Top 25% / 10% / 5% / 1% / 0.5% / 0.1%) -->
      ${renderRankCutoffsCard()}

      <!-- Inline Official .dem Single-Match Analyzer & Auto-Verified Leaderboard Submitter -->
      <div class="theater-frame lb-import-banner">
        <div class="flex-between" style="flex-wrap:wrap;gap:8px">
          <div>
            <strong class="display-title text-emerald" style="font-size:15px">🔬 单局录像编号 · 官方 .dem 深度分析 & 自动实证上榜</strong>
            <div class="text-dim" style="font-size:12px;margin-top:2px">粘贴任意 Dota 2 迷乱奇境录像编号（<strong>胜局 / 败局均可</strong>），15–40 秒云端解包官方 .dem：自动验出真实难度、4 人全伤害（含 1 号位）、纯 Boss 伤、纪念品与强化宝石；<strong>胜局自动带 ✓ 实证录入全球榜</strong>，败局生成可分享复盘战报！</div>
            <div style="font-size:11.5px;margin-top:5px;color:#fde68a;opacity:0.92">🔒 <strong>未开启「公开比赛数据」</strong>或暂未进入自动雷达的冲层玩家，粘贴任意 10 位录像编号即可穿透隐私还原实证上榜（通关难 20+ 自动加入永久高难 VIP 追踪池）。</div>
          </div>
          <span class="gem-badge-stat">支持胜局上榜 · 败局复盘 · 纪念品/宝石全解包</span>
        </div>
        <div class="lb-import-form">
          <input type="text" id="lb-imp-id" class="dc-input" value="${DC.esc(lbState.importMatchId)}" placeholder="粘贴 10 位 Dota 2 录像编号 Match ID（如 9144153853）" style="flex:1;min-width:240px" inputmode="numeric">
          <button type="button" class="btn-gold" id="lb-imp-submit"${lbState.importing ? ' disabled' : ''}>
            ${lbState.importing ? '⏳ .dem 云端解包中…' : '🔬 深度分析 & 自动上榜'}
          </button>
          ${lbState.lastAnalyzedRun ? `<button type="button" class="btn-ghost btn-sm" id="lb-imp-reopen">📊 打开 #${DC.esc(lbState.lastAnalyzedRun.match_id)} 战报</button>` : ''}
        </div>
        ${lbState.importStatus ? `<div class="text-cyan" style="font-size:12.5px;margin-top:8px;line-height:1.5">${DC.esc(lbState.importStatus)}</div>` : ''}
        ${lbState.lastAnalyzedRun ? `
          <div class="gratitude-strip">
            <span>🏆 录像 .dem 解析完成！如果这个免费自动上榜工具帮到了你，欢迎请站长喝杯奶茶支持服务器与解析器持续运行</span>
            <button type="button" class="gratitude-strip-btn" data-open-sponsor>☕ 支持共建 · 解锁暗金框</button>
          </div>
        ` : ''}
      </div>

      <!-- 2-Row Prominent Difficulty Classification Filter Bar -->
      ${renderDifficultyFilterBar(totalGlobal)}

      <!-- Tier Speedrun Quick Strip -->
      <div class="velvet-card" style="padding:10px 13px;margin-bottom:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
        <span style="font-size:12.5px;font-weight:800;color:var(--gold-bright)">⚡ 分档速通挑战榜：</span>
        <div class="flex-wrap" style="gap:6px">
          ${[
            ['5', '', '⚡ 难5速通'],
            ['10', '', '⚡ 难10速通'],
            ['20', '', '⚡ 难20速通'],
            ['50', '', '⚡ 难50速通'],
            ['100', '', '👑 难100速通'],
            ['', 'aghanim', '🔮 阿哈利姆速通'],
          ].map(([d, b, lbl]) => {
            const isOn = lbState.sort === 'speed' && ((d && String(lbState.diffExact) === d) || (b && lbState.boss === b && !lbState.diffExact));
            return `<button type="button" class="pill-tab${isOn ? ' is-active' : ''}" data-lb-speedrun="${d}|${b}" style="font-size:12px;padding:4px 10px">${lbl}</button>`;
          }).join('')}
        </div>
      </div>

      <!-- Server-Side Sort Tabs & Filter Bar -->
      <div class="sub-tabs" style="margin-bottom:12px">
        ${[
          ['diff', '🏔️ 最高难度'],
          ['speed', '⚡ 最快通关'],
          ['dmg', '🔥 最高总伤'],
          ['boss_dmg', '🎯 最高真Boss伤'],
          ['heal', '💚 最高治疗'],
          ['recent', '🕒 最新入库'],
        ].map(([k, lbl]) => `<button type="button" class="sub-tab${lbState.sort === k ? ' is-active' : ''}" data-lb-sort="${k}">${lbl}</button>`).join('')}
      </div>

      <div class="filter-bar">
        <select id="lb-f-hero" class="dc-select">
          <option value="">全部 31 英雄</option>
          ${heroesSorted.map((h) => `<option value="${DC.esc(h.slug)}"${lbState.hero === h.slug ? ' selected' : ''}>${DC.esc(h.cn)} (${DC.esc(h.en)})</option>`).join('')}
        </select>

        <select id="lb-f-boss" class="dc-select">
          <option value="">全部 Boss</option>
          <option value="cogliacci"${lbState.boss === 'cogliacci' ? ' selected' : ''}>🎭 科里奥克奇（木偶王）</option>
          <option value="aghanim"${lbState.boss === 'aghanim' ? ' selected' : ''}>🔮 隐藏关 · 阿哈利姆</option>
        </select>

        <label class="flex-row" style="gap:6px;font-size:12.5px;cursor:pointer;padding:0 6px;user-select:none">
          <input type="checkbox" id="lb-f-parsed"${lbState.parsedOnly ? ' checked' : ''} style="accent-color:var(--gold)">
          <span>仅深度解析 (${DC.fmtNum(parsedGlobal)}局)</span>
        </label>

        <input type="search" id="lb-f-q" class="dc-input" value="${DC.esc(lbState.q)}" placeholder="搜索玩家昵称 / 英雄 / 对局号…" style="flex:1;min-width:190px">

        <span class="tag-pill text-gold tabular">命中 ${DC.fmtNum(lbState.total)} 局</span>
      </div>

      <!-- Active Scope Summary Banner -->
      ${renderScopeSummaryBanner(totalGlobal)}

      <!-- Paginated Live Table -->
      ${lbState.error ? `
        <div class="error-state">
          <strong>榜单数据请求失败</strong>
          <p style="margin:8px 0 14px">${DC.esc(lbState.error)}</p>
          <button type="button" class="btn-gold btn-sm" data-lb-action="retry">重新加载</button>
        </div>
      ` : lbState.loading ? `
        <div class="velvet-card card-pad">
          <div class="skeleton-pulse" style="height:36px;margin-bottom:10px"></div>
          <div class="skeleton-pulse" style="height:44px;margin-bottom:8px"></div>
          <div class="skeleton-pulse" style="height:44px;margin-bottom:8px"></div>
          <div class="skeleton-pulse" style="height:44px;margin-bottom:8px"></div>
          <div class="skeleton-pulse" style="height:44px"></div>
        </div>
      ` : !lbState.runs.length ? `
        <div class="empty-state">当前筛选条件下暂无匹配战报，试试切换难度分档、清空搜索词或取消勾选「仅深度解析」。</div>
      ` : `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th style="width:68px">排名</th>
                <th>对局 / 玩家 / 时间</th>
                <th>难度 / 档位</th>
                <th>4 人阵容</th>
                <th>通关时长</th>
                <th>全队伤害 / 真Boss伤</th>
                <th>终局 Boss</th>
                <th style="text-align:right">战报</th>
              </tr>
            </thead>
            <tbody>
              ${lbState.runs.map((r, i) => {
                const absRank = (lbState.page - 1) * lbState.limit + i + 1;
                let rankHtml = `<span class="text-dim">#${absRank}</span>`;
                if (absRank === 1) rankHtml = '<span class="lb-rank-cell text-gold-bright"><img class="lb-flag-ico" src="art/ui/flag_gold.png" alt="#1" style="width:18px;height:18px">#1</span>';
                else if (absRank === 2) rankHtml = '<span class="lb-rank-cell" style="color:#e2e8f0"><img class="lb-flag-ico" src="art/ui/flag_silver.png" alt="#2" style="width:18px;height:18px">#2</span>';
                else if (absRank === 3) rankHtml = '<span class="lb-rank-cell" style="color:#f59e0b"><img class="lb-flag-ico" src="art/ui/flag_bronze.png" alt="#3" style="width:18px;height:18px">#3</span>';

                const isZhLang = String((DC.state && DC.state.lang) || 'zh').toLowerCase().startsWith('zh');
                const rawAuthor = DC.cleanName(r.author) || (isZhLang ? '匿名车队' : 'Anonymous Squad');
                const authorClean = isZhLang ? rawAuthor : rawAuthor.replace(/\s*车队[（(]国服[）)]/g, ' Squad (CN)').replace(/\s*车队/g, ' Squad');
                const squadPros = (r.squad || []).map((sq) => DC.getPro(sq && sq.account_id)).filter(Boolean);
                const proBadgesHtml = squadPros.slice(0, 2).map((pp) => DC.renderProBadge(pp, { compact: true })).join(' ');
                const hasDmg = r.parsed && Number(r.totalDmgM) > 0;
                const hasBoss = r.parsed && Number(r.totalBossDmg) > 0;
                const dmgCell = hasDmg
                  ? `<div class="nw-nowrap"><strong class="text-amber">${Number(r.totalDmgM).toFixed(2)}M</strong>${hasBoss ? ` <span class="text-muted">/</span> <span class="text-crimson nw-nowrap">${DC.fmtCompact(r.totalBossDmg)}</span>` : ''}</div>
                     <div class="nw-nowrap" style="font-size:11px;color:var(--text-muted)">治疗 ${Number(r.totalHealing) > 0 ? DC.fmtCompact(r.totalHealing) : '—'} · 死 ${r.totalDeaths ?? '—'}</div>`
                  : `<div><span class="lb-unparsed-pill">待深解析</span></div>
                     <div class="nw-nowrap" style="font-size:11px;color:var(--text-muted)">治疗 ${Number(r.totalHealing) > 0 ? DC.fmtCompact(r.totalHealing) : '—'} · 死 ${r.totalDeaths ?? '—'}</div>`;

                return `
                  <tr data-lb-row="${DC.esc(r.match_id)}" style="cursor:pointer">
                    <td>${rankHtml}</td>
                    <td>
                      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-weight:700;color:var(--text)">
                        ${renderRunCountryBadges(r)}
                        <span class="tabular">#${DC.esc(r.match_id)}</span>
                        <button type="button" class="btn-ghost btn-xs" style="padding:1px 6px;font-size:11px" data-lb-copy="${DC.esc(r.match_id)}" title="一键复制录像编号 ${DC.esc(r.match_id)}">📋 复制</button>
                        ${r.has_build ? '<span class="tag-pill" style="font-size:10.5px;padding:0 6px;color:#e9d5ff;border-color:rgba(192,132,252,0.5);background:rgba(124,58,237,0.2)">💎 含宝石</span>' : ''}
                        ${Array.isArray(r.squad) && r.squad.length >= 1 && r.squad.length < 4 ? `<span class="tag-pill" style="font-size:10.5px;padding:0 6px;color:#fda4af;border-color:rgba(244,63,94,0.5);background:rgba(244,63,94,0.16);font-weight:800">🔥 ${r.squad.length === 1 ? 'SOLO' : (r.squad.length === 2 ? 'DUO' : 'TRIO')}</span>` : ''}
                        ${proBadgesHtml}
                        <span class="text-dim" style="font-weight:500" data-no-i18n>· ${DC.esc(authorClean)}</span>
                      </div>
                      <div style="font-size:11px;color:var(--text-muted)">${DC.timeAgo(r.startTime)} ${r.avgRankTier ? `· ${formatRankTier(r.avgRankTier)}` : ''}</div>
                    </td>
                    <td>${renderDifficultyBadge(r)}</td>
                    <td>${renderHeroMiniAvatars(r.squad && r.squad.length ? r.squad : r.heroIds)}</td>
                    <td><strong class="text-gold-bright tabular nw-nowrap">${DC.esc(r.clearTimeStr || DC.fmtTime(r.clearTimeSec))}</strong></td>
                    <td>${dmgCell}</td>
                    <td>${renderBossBadge(r.boss)}</td>
                    <td style="text-align:right">
                      <button type="button" class="btn-ghost btn-xs" style="white-space:nowrap" data-lb-open="${DC.esc(r.match_id)}">战报详情 →</button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
        ${renderPagination()}
      `}
    `;

    bindLeaderboardEvents();
    if (lbContainer && window.DC_I18N && DC.state && DC.state.lang && DC.state.lang !== 'zh') {
      window.DC_I18N.translateDom(lbContainer);
    }
    restoreContainerFocus(lbContainer, savedFocus);
  }

  function bindLeaderboardEvents() {
    if (!lbContainer) return;

    const impIdEl = lbContainer.querySelector('#lb-imp-id');
    if (impIdEl) {
      impIdEl.addEventListener('input', () => { lbState.importMatchId = impIdEl.value; });
      impIdEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); handleImportMatch(); }
      });
    }
    const impDiffEl = lbContainer.querySelector('#lb-imp-diff');
    if (impDiffEl) {
      impDiffEl.addEventListener('change', () => { lbState.importDiff = impDiffEl.value; });
    }
    const impBtn = lbContainer.querySelector('#lb-imp-submit');
    if (impBtn) {
      impBtn.addEventListener('click', () => handleImportMatch());
    }
    const reopenBtn = lbContainer.querySelector('#lb-imp-reopen');
    if (reopenBtn && lbState.lastAnalyzedRun) {
      reopenBtn.addEventListener('click', () => openRunReport(lbState.lastAnalyzedRun));
    }

    const heroSel = lbContainer.querySelector('#lb-f-hero');
    if (heroSel) {
      heroSel.addEventListener('change', () => {
        lbState.hero = heroSel.value;
        lbState.page = 1;
        fetchLeaderboardRuns();
      });
    }
    const bossSel = lbContainer.querySelector('#lb-f-boss');
    if (bossSel) {
      bossSel.addEventListener('change', () => {
        lbState.boss = bossSel.value;
        lbState.page = 1;
        fetchLeaderboardRuns();
      });
    }
    const parsedChk = lbContainer.querySelector('#lb-f-parsed');
    if (parsedChk) {
      parsedChk.addEventListener('change', () => {
        lbState.parsedOnly = parsedChk.checked;
        lbState.page = 1;
        fetchLeaderboardRuns();
      });
    }
    const qInput = lbContainer.querySelector('#lb-f-q');
    if (qInput) {
      DC.bindImeInput(qInput, () => {
        lbState.q = qInput.value;
        clearTimeout(lbSearchTimer);
        lbSearchTimer = setTimeout(() => {
          lbState.page = 1;
          fetchLeaderboardRuns();
        }, 320);
      });
    }

    const calcInput = lbContainer.querySelector('#lb-calc-diff');
    if (calcInput) {
      calcInput.addEventListener('input', () => {
        const cleaned = calcInput.value.replace(/\D/g, '').slice(0, 3);
        if (calcInput.value !== cleaned) calcInput.value = cleaned;
        lbState.calcDiff = cleaned;
        const outEl = lbContainer.querySelector('#lb-calc-out');
        if (outEl) {
          outEl.innerHTML = renderCalcResultHtml(cleaned);
          if (window.DC_I18N && DC.state && DC.state.lang && DC.state.lang !== 'zh') {
            window.DC_I18N.apply(outEl);
          }
        }
      });
    }

    lbContainer.onclick = (e) => {
      const target = e.target;
      if (!target || !target.closest) return;

      const copyBtn = target.closest('[data-lb-copy]');
      if (copyBtn) {
        e.stopPropagation();
        const mid = copyBtn.getAttribute('data-lb-copy') || '';
        if (mid) {
          DC.copyText(mid).then((ok) => {
            DC.toast(ok ? `📋 已复制完整录像编号：${mid}（可进 Dota 2 观战直接粘贴下载）` : `录像编号：${mid}`, ok ? 'success' : 'info');
          });
        }
        return;
      }

      const bossTab = target.closest('[data-lb-boss-tab]');
      if (bossTab) {
        e.preventDefault();
        const nextBoss = bossTab.getAttribute('data-lb-boss-tab') || '';
        if (lbState.boss !== nextBoss) {
          lbState.boss = nextBoss;
          lbState.page = 1;
          syncLeaderboardUrl();
          fetchLeaderboardRuns();
        }
        return;
      }

      const bucketBtn = target.closest('[data-lb-bucket]');
      if (bucketBtn) {
        const b = normalizeDiffBucket(bucketBtn.getAttribute('data-lb-bucket'));
        if (lbState.diffExact || lbState.diffBucket !== b) {
          lbState.diffBucket = b;
          lbState.diffExact = '';
          lbState.page = 1;
          syncLeaderboardUrl();
          fetchLeaderboardRuns();
        }
        return;
      }

      const diffBtn = target.closest('[data-lb-diff]');
      if (diffBtn) {
        const d = String(parseInt(diffBtn.getAttribute('data-lb-diff'), 10) || '');
        if (d) {
          if (lbState.diffExact === d) {
            lbState.diffExact = '';
            lbState.diffBucket = 'verified';
          } else {
            lbState.diffExact = d;
            lbState.diffBucket = '';
          }
          lbState.page = 1;
          syncLeaderboardUrl();
          fetchLeaderboardRuns();
        }
        return;
      }

      const sortBtn = target.closest('[data-lb-sort]');
      if (sortBtn) {
        const s = sortBtn.getAttribute('data-lb-sort');
        if (s && s !== lbState.sort) {
          lbState.sort = s;
          lbState.page = 1;
          fetchLeaderboardRuns();
        }
        return;
      }

      const pageBtn = target.closest('[data-lb-page]');
      if (pageBtn && !pageBtn.disabled) {
        const p = parseInt(pageBtn.getAttribute('data-lb-page'), 10);
        if (p >= 1) {
          lbState.page = p;
          fetchLeaderboardRuns();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }

      const srBtn = target.closest('[data-lb-speedrun]');
      if (srBtn) {
        const [d, b] = String(srBtn.getAttribute('data-lb-speedrun') || '|').split('|');
        lbState.sort = 'speed';
        lbState.diffBucket = 'all';
        lbState.diffExact = d || '';
        lbState.boss = b || '';
        lbState.page = 1;
        fetchLeaderboardRuns();
        return;
      }

      const proRegBtn = target.closest('[data-lb-pro-reg]');
      if (proRegBtn) {
        lbState.proRegion = proRegBtn.getAttribute('data-lb-pro-reg') || 'all';
        lbState.proExpanded = false;
        lbState.showProHall = true;
        renderLeaderboardDOM();
        return;
      }

      const actBtn = target.closest('[data-lb-action]');
      if (actBtn) {
        const act = actBtn.getAttribute('data-lb-action');
        if (act === 'retry') fetchLeaderboardRuns();
        else if (act === 'toggle-bench') {
          lbState.showBenchmarks = !lbState.showBenchmarks;
          renderLeaderboardDOM();
        } else if (act === 'toggle-pro-hall') {
          lbState.showProHall = !lbState.showProHall;
          renderLeaderboardDOM();
        } else if (act === 'toggle-pro-more') {
          lbState.proExpanded = !lbState.proExpanded;
          renderLeaderboardDOM();
        }
        return;
      }

      const openBtn = target.closest('[data-lb-open]');
      if (openBtn) {
        const id = openBtn.getAttribute('data-lb-open');
        if (id) openRunReportById(id);
        return;
      }

      const row = target.closest('[data-lb-row]');
      if (row) {
        const id = row.getAttribute('data-lb-row');
        if (id) openRunReportById(id);
      }
    };
  }

  function renderLeaderboardView(container, params) {
    injectStyles();
    lbContainer = container;
    if (!DC.proLb && DC.proLbStatus === 'idle') {
      DC.loadProLeaderboard();
    }

    let filterChanged = false;
    let autoAnalyzeMid = '';
    if (params && params.match) {
      const mClean = String(params.match).replace(/\D/g, '');
      if (/^\d{8,12}$/.test(mClean)) {
        lbState.importMatchId = mClean;
        autoAnalyzeMid = mClean;
      }
    } else if (params && params.import) {
      lbState.importMatchId = String(params.import).replace(/\D/g, '');
    }
    if (params && params.diff !== undefined && String(params.diff).trim() !== '') {
      const parsedDiff = parseInt(String(params.diff), 10);
      if (parsedDiff > 0) {
        const dStr = String(parsedDiff);
        if (lbState.diffExact !== dStr || lbState.diffBucket !== '') {
          lbState.diffExact = dStr;
          lbState.diffBucket = '';
          lbState.page = 1;
          filterChanged = true;
        }
      }
    } else if (params && (params.diff_bucket !== undefined || params.bucket !== undefined)) {
      const rawB = params.diff_bucket !== undefined ? params.diff_bucket : params.bucket;
      const nb = normalizeDiffBucket(rawB);
      if (lbState.diffBucket !== nb || lbState.diffExact !== '') {
        lbState.diffBucket = nb;
        lbState.diffExact = '';
        lbState.page = 1;
        filterChanged = true;
      }
    }
    if (params && params.boss !== undefined) {
      const nextBoss = String(params.boss || '').trim().toLowerCase();
      if (lbState.boss !== nextBoss) {
        lbState.boss = nextBoss;
        lbState.page = 1;
        filterChanged = true;
      }
    }

    renderLeaderboardDOM();
    fetchChampionsOnce();
    if (filterChanged || (!lbState.runs.length && !lbState.loading)) {
      fetchLeaderboardRuns();
    }
    if (autoAnalyzeMid && !lbState.importing) {
      handleImportMatch(autoAnalyzeMid);
    }
  }

  // ==========================================================================
  // VIEW 2: #/player — Personal Steam ID / Friend ID / Nickname Lookup
  // ==========================================================================
  const plState = {
    query: '',
    accountId: null,
    loading: false,
    searchingNick: false,
    error: '',
    notice: '',
    noticeKind: 'amber',
    sourceMode: 'opendota', // opendota | opendota_light | d1_fallback | d1_private
    searchCandidates: [],
    profile: null,
    matches: [], // merged OpenDota + D1 Midway matches
    d1ById: {},
    d1Runs: [],
    d1Matches: [],
    d1TrackedStats: null,
    odPending: false,
    filterResult: 'all', // all | win | loss
    filterHero: '',
    pushingId: '',
    syncStatus: 'idle', // idle | running | done | cooldown | queued_radar | error
    syncNote: '',
    syncAid: null,
    syncPollTimer: null,
    syncPolls: 0,
  };

  function stopPlayerSyncPoll() {
    if (plState.syncPollTimer) {
      clearInterval(plState.syncPollTimer);
      plState.syncPollTimer = null;
    }
  }

  async function refreshPlayerD1Overlay(numAid) {
    try {
      if (DC.invalidateApiCache) DC.invalidateApiCache(`/api/player/${numAid}/runs`);
      const d1Resp = await DC.apiGet(`/api/player/${numAid}/runs?refresh=1`, 12000);
      if (plState.accountId !== numAid) return false;
      const prevCount = plState.d1Runs.length;
      const d1Combined = absorbD1Payload(d1Resp, numAid);
      const byId = new Map(plState.matches.map((m) => [m.match_id, m]));
      d1Combined.forEach((d1Match) => {
        const mid = d1Match.match_id;
        if (byId.has(mid)) {
          const m = byId.get(mid);
          if (!m.items.length && d1Match.items.length) m.items = d1Match.items;
          if (!m.gpm && d1Match.gpm) m.gpm = d1Match.gpm;
          if (!m.last_hits && d1Match.last_hits) m.last_hits = d1Match.last_hits;
          if (!m.hero_healing && d1Match.hero_healing) m.hero_healing = d1Match.hero_healing;
          if (!m.level && d1Match.level) m.level = d1Match.level;
          if (d1Match.rawDmg) m.rawDmg = d1Match.rawDmg;
          if (d1Match.rawBossDmg) m.rawBossDmg = d1Match.rawBossDmg;
        } else {
          byId.set(mid, d1Match);
        }
      });
      plState.matches = Array.from(byId.values()).sort((a, b) => (b.start_time || 0) - (a.start_time || 0));
      if (plContainer && DC.state.route === 'player') renderPlayerDOM();
      return plState.d1Runs.length > prevCount;
    } catch {
      return false;
    }
  }

  function startPlayerSyncPoll(numAid, baselineVerifiedCount, baselineMaxDiff, immediateCheck = false) {
    stopPlayerSyncPoll();
    plState.syncPolls = 0;
    let lastSeenCnt = baselineVerifiedCount;
    let lastSeenMax = baselineMaxDiff;

    const runOnePoll = async () => {
      if (plState.accountId !== numAid || DC.state.route !== 'player') {
        stopPlayerSyncPoll();
        return;
      }
      plState.syncPolls += 1;
      if (plState.syncPolls > 25) {
        stopPlayerSyncPoll();
        plState.syncStatus = 'done';
        plState.syncNote = '云端仍在后台排队解析最新录像，稍后点击刷新即可查看更新。';
        if (plContainer && DC.state.route === 'player') renderPlayerDOM();
        return;
      }
      try {
        const st = await DC.apiGet(`/api/player/${numAid}/sync-status?t=${Date.now()}`, 10000);
        if (!st || !st.ok || plState.accountId !== numAid) return;
        const curCnt = Number(st.d1_verified_count || 0);
        const curMax = Number(st.d1_max_diff || 0);
        if (st.status === 'done' || st.status === 'idle' || st.status === 'error') {
          stopPlayerSyncPoll();
          await refreshPlayerD1Overlay(numAid);
          plState.syncStatus = st.status === 'error' ? 'error' : 'done';
          plState.syncNote = st.note || (curMax > baselineMaxDiff
            ? `已实时更新最高实证难度至 难 ${curMax}！`
            : '云端实时解包已完成，已刷新最新战绩与宝石数据！');
          if (plContainer && DC.state.route === 'player') renderPlayerDOM();
          if (curMax > baselineMaxDiff || Number(st.newly_verified || 0) > 0 || curCnt > baselineVerifiedCount) {
            DC.toast(`✅ ${plState.syncNote}`, 'success', 4500);
          }
        } else if (curCnt > lastSeenCnt || curMax > lastSeenMax) {
          // Mid-flight progressive update: show newly unpacked matches right away while tail replays finish!
          lastSeenCnt = Math.max(lastSeenCnt, curCnt);
          lastSeenMax = Math.max(lastSeenMax, curMax);
          await refreshPlayerD1Overlay(numAid);
          if (st.note) plState.syncNote = st.note;
          if (plContainer && DC.state.route === 'player') renderPlayerDOM();
        }
      } catch { /* non-fatal */ }
    };

    plState.syncPollTimer = setInterval(runOnePoll, 4000);
    if (immediateCheck) runOnePoll();
  }

  async function triggerInstantPlayerSync(numAid, matchIds = [], isManual = false) {
    if (!numAid) return;
    const stNow = computePlayerStats();
    const baseMax = stNow.maxVerifiedDiff || 0;
    const baseCnt = plState.d1Runs.length;
    plState.syncAid = numAid;
    plState.syncStatus = 'running';
    plState.syncNote = '⚡ 正在触发云端实时 .dem 录像解包（预计 30–60 秒），完成后自动刷新…';
    if (plContainer && DC.state.route === 'player') renderPlayerDOM();
    try {
      const res = await DC.apiPost(`/api/player/${numAid}/sync`, { match_ids: matchIds.slice(0, 15) }, 14000);
      if (plState.accountId !== numAid) return;
      if (!res || res.ok === false) {
        plState.syncStatus = 'error';
        plState.syncNote = (res && res.error) ? `实时同步触发失败：${res.error}` : '实时同步触发失败，已加入 30 分钟雷达自动追踪。';
        if (plContainer && DC.state.route === 'player') renderPlayerDOM();
        return;
      }
      plState.syncStatus = res.status || 'running';
      plState.syncNote = res.note || '正在云端实时解包最新 .dem 录像（约 30–60 秒）…';
      if (plState.syncStatus === 'running') {
        startPlayerSyncPoll(numAid, baseCnt, baseMax);
        if (isManual) DC.toast('⚡ 已启动云端实时解包，约 30–60 秒后自动刷新！', 'info', 3500);
      } else if (isManual) {
        DC.toast(plState.syncNote, 'info', 3200);
      }
      if (plContainer && DC.state.route === 'player') renderPlayerDOM();
    } catch {
      if (plState.accountId !== numAid) return;
      plState.syncStatus = 'queued_radar';
      plState.syncNote = '已加入高优追踪池，下轮 30 分钟雷达将自动补全最新难度。';
      if (plContainer && DC.state.route === 'player') renderPlayerDOM();
    }
  }

  let plContainer = null;

  const MIDWAY_KINGS_FALLBACK = [
    {
      rank: 1,
      diff: 100,
      matchId: '9173927970',
      clearTimeStr: '58:39',
      titleZh: '迷乱之王',
      members: [
        { id: 138708457, name: 'qwerty' },
        { id: 855979945, name: '终止' },
        { id: 907890343, name: '未想好的新名字' },
        { id: 182180491, name: '秋风' },
      ],
    },
    {
      rank: 2,
      diff: 91,
      matchId: '9175172527',
      clearTimeStr: '58:28',
      titleZh: '迷乱之王',
      members: [
        { id: 359749304, name: '大肥鹅Q', enName: 'bigfatpenguinQ' },
        { id: 215104586, name: '病人' },
        { id: 1530079426, name: '逆风毅' },
        { id: 170844276, name: 'easy' },
      ],
    },
    {
      rank: 3,
      diff: 89,
      matchId: '9172293621',
      clearTimeStr: '54:59',
      titleZh: '迷乱之王',
      members: [
        { id: 193347301, name: '夏悠' },
        { id: 386562850, name: '这是何意啊？' },
        { id: 902534963, name: 'Kimochi' },
        { id: 353510942, name: '库佩' },
      ],
    },
  ];

  const midwayKingsState = {
    squads: MIDWAY_KINGS_FALLBACK,
    loaded: false,
    loading: false,
  };

  function cleanPrestigeName(rawName, accountId) {
    const numId = Number(accountId || 0);
    if (numId === 359749304) return '大肥鹅Q';
    return DC.cleanName(String(rawName || '')).replace(/\s*\(M2\)\s*/gi, '').trim() || `#${numId}`;
  }

  async function loadMidwayKingsTop3() {
    if (midwayKingsState.loaded || midwayKingsState.loading) return;
    midwayKingsState.loading = true;
    try {
      const res = await DC.apiGet('/api/runs?diff_bucket=verified&sort=diff&limit=80', 10000);
      const runs = Array.isArray(res && res.runs) ? res.runs : [];
      const titles = ['迷乱之王', '迷乱之王', '迷乱之王'];
      const picked = [];
      for (const r of runs) {
        if (picked.length >= 3) break;
        if (!r || r.radiantWin === false || Number(r.difficulty || 0) <= 0) continue;
        const sq = Array.isArray(r.squad) ? r.squad : [];
        const validMembers = sq
          .map((p) => ({
            id: Number(p && p.account_id || 0),
            name: cleanPrestigeName(p && p.name, p && p.account_id),
            enName: Number(p && p.account_id || 0) === 359749304 ? 'bigfatpenguinQ' : '',
          }))
          .filter((m) => m.id > 0);
        if (!validMembers.length) continue;
        const idSet = new Set(validMembers.map((m) => m.id));
        const dup = picked.some((ex) => {
          let overlap = 0;
          for (const em of ex.members) {
            if (idSet.has(em.id)) overlap++;
          }
          return overlap >= 3;
        });
        if (dup) continue;
        const rank = picked.length + 1;
        picked.push({
          rank,
          diff: Number(r.difficulty || 0),
          matchId: String(r.match_id || ''),
          clearTimeStr: String(r.clearTimeStr || ''),
          titleZh: titles[rank - 1] || '迷乱之王',
          members: validMembers.slice(0, 4),
        });
      }
      if (picked.length === 3) {
        midwayKingsState.squads = picked;
        midwayKingsState.loaded = true;
        if (plContainer && DC.state.route === 'player') renderPlayerDOM();
      }
    } catch {
      // keep verified fallback silently
    } finally {
      midwayKingsState.loading = false;
    }
  }

  function convertD1RunToPlayerMatch(run, accountId) {
    if (!run || !run.match_id) return null;
    const sq = Array.isArray(run.squad) ? run.squad : [];
    const me = sq.find((p) => Number(p.account_id) === Number(accountId)) || null;
    if (!me) return null;
    const heroId = Number((me && me.hero_id) || (me && me.slug && DC.SLUG_TO_HERO_ID[me.slug]) || 0);
    const slug = (me && me.slug && DC.heroBySlug[me.slug] ? me.slug : '') || DC.HERO_ID_TO_SLUG[heroId] || '';
    if (!slug) return null;
    const itemKeys = (Array.isArray(me && me.items) ? me.items : [])
      .map(resolveNumericItemKey)
      .filter(Boolean);
    return {
      match_id: String(run.match_id),
      hero_id: heroId || DC.SLUG_TO_HERO_ID[slug] || 0,
      slug,
      win: run.radiantWin !== false,
      duration: Number(run.clearTimeSec || 0),
      start_time: Number(run.startTime || 0),
      deaths: Number((me && me.deaths) || 0),
      last_hits: Number((me && me.last_hits) || 0),
      hero_healing: Number((me && me.rawHealing) || 0),
      gpm: Number((me && me.gpm) || 0),
      level: Number((me && me.level) || 0),
      rawDmg: Number((me && me.rawDmg) || 0),
      rawBossDmg: Number((me && me.rawBossDmg) || 0),
      net_worth: Number((me && me.net_worth) || 0),
      version: run.parsed ? 1 : null,
      rawItems: itemKeys,
      items: itemKeys,
      fromD1: true,
    };
  }

  function convertD1ItemRowToPlayerMatch(row) {
    if (!row || !row.match_id) return null;
    const heroId = Number(row.hero_id || 0);
    const slug = DC.HERO_ID_TO_SLUG[heroId] || '';
    if (!slug) return null;
    const itemKeys = (Array.isArray(row.items) ? row.items : [])
      .map(resolveNumericItemKey)
      .filter(Boolean);
    return {
      match_id: String(row.match_id),
      hero_id: heroId,
      slug,
      win: Boolean(row.win),
      duration: Number(row.duration_sec || 0),
      start_time: Number(row.start_time || 0),
      deaths: Number(row.deaths || 0),
      last_hits: Number(row.last_hits || 0),
      hero_healing: Number(row.hero_healing || 0),
      gpm: Number(row.gpm || 0),
      level: Number(row.level || 0),
      rawDmg: 0,
      rawBossDmg: 0,
      net_worth: 0,
      version: row.parsed ? 1 : null,
      rawItems: itemKeys,
      items: itemKeys,
      fromD1: true,
    };
  }

  function absorbD1Payload(d1Val, numAid) {
    const runs = d1Val && Array.isArray(d1Val.runs) ? d1Val.runs : [];
    const piRows = d1Val && Array.isArray(d1Val.d1_matches) ? d1Val.d1_matches : [];
    plState.d1Runs = runs;
    plState.d1Matches = piRows;
    plState.d1TrackedStats = (d1Val && d1Val.tracked_stats) || null;
    plState.d1Runs.forEach(cacheRun);

    const nextById = { ...(plState.d1ById || {}) };
    runs.forEach((r) => {
      if (r && r.match_id) nextById[String(r.match_id)] = r;
    });
    piRows.forEach((row) => {
      const mid = String((row && row.match_id) || '');
      const diff = Number((row && row.difficulty) || 0);
      if (mid && diff >= 1 && !nextById[mid]) {
        nextById[mid] = {
          match_id: mid,
          difficulty: diff,
          insanity: Number(row.insanity || (diff > 5 ? diff - 5 : 0)),
          diffVerified: true,
          radiantWin: Boolean(row.win),
          radiant_win: Boolean(row.win),
          boss: String(row.boss || ''),
          clearTimeSec: Number(row.duration_sec || 0),
          startTime: Number(row.start_time || 0),
        };
      }
    });
    plState.d1ById = nextById;

    // Combine full win+loss history from player_items with rich win records from runs
    const byId = new Map();
    piRows.forEach((row) => {
      const pm = convertD1ItemRowToPlayerMatch(row);
      if (pm) byId.set(pm.match_id, pm);
    });
    runs.forEach((r) => {
      const rm = convertD1RunToPlayerMatch(r, numAid);
      if (!rm) return;
      if (byId.has(rm.match_id)) {
        const cur = byId.get(rm.match_id);
        if (!cur.items.length && rm.items.length) cur.items = rm.items;
        if (!cur.gpm && rm.gpm) cur.gpm = rm.gpm;
        if (!cur.last_hits && rm.last_hits) cur.last_hits = rm.last_hits;
        if (!cur.hero_healing && rm.hero_healing) cur.hero_healing = rm.hero_healing;
        if (!cur.level && rm.level) cur.level = rm.level;
        if (rm.rawDmg) cur.rawDmg = rm.rawDmg;
        if (rm.rawBossDmg) cur.rawBossDmg = rm.rawBossDmg;
      } else {
        byId.set(rm.match_id, rm);
      }
    });
    return Array.from(byId.values()).sort((a, b) => (b.start_time || 0) - (a.start_time || 0));
  }

  function extractNameFromD1Runs(runs, accountId) {
    for (let i = 0; i < runs.length; i++) {
      const sq = Array.isArray(runs[i].squad) ? runs[i].squad : [];
      const me = sq.find((p) => Number(p.account_id) === Number(accountId));
      if (me && me.name) {
        const clean = DC.cleanName(me.name);
        if (clean && clean !== '匿名玩家') return clean;
      }
    }
    return '';
  }

  async function lookupPlayerByQuery(rawInput) {
    const q = String(rawInput || '').trim();
    plState.query = q;
    plState.error = '';
    plState.searchCandidates = [];

    if (!q) {
      DC.toast('请输入 Dota 2 好友码、Steam64 ID 或玩家昵称', 'warn');
      return;
    }

    const parsedAid = parseSteamAccountId(q);
    if (parsedAid) {
      await loadPlayerProfile(parsedAid);
      return;
    }

    // Nickname search directly via OpenDota
    plState.searchingNick = true;
    renderPlayerDOM();
    try {
      const list = await DC.fetchOpenDota(`/search?q=${encodeURIComponent(q)}`, 12000);
      plState.searchCandidates = Array.isArray(list) ? list.slice(0, 12) : [];
      if (!plState.searchCandidates.length) {
        plState.error = `未找到昵称包含「${q}」的公开 Dota 2 玩家。建议直接粘贴 32 位好友码或 17 位 Steam64 ID。`;
      }
    } catch (err) {
      plState.error = `昵称搜索失败：${err && err.message ? err.message : String(err)}`;
    } finally {
      plState.searchingNick = false;
      renderPlayerDOM();
    }
  }

  async function loadPlayerProfile(aid, forceRefresh = false) {
    const numAid = Number(aid);
    if (!numAid || Number.isNaN(numAid)) return;
    if (!forceRefresh && plState.accountId === numAid && plState.profile && !plState.loading) {
      renderPlayerDOM();
      // If user navigated away while a sync job was running and came back, immediately resume sync-status polling!
      if (plState.syncStatus === 'running' && plState.syncAid === numAid && !plState.syncPollTimer) {
        const stNow = computePlayerStats();
        startPlayerSyncPoll(numAid, plState.d1Runs.length, stNow.maxVerifiedDiff || 0, true);
      }
      return;
    }

    stopPlayerSyncPoll();
    plState.accountId = numAid;
    plState.query = String(numAid);
    plState.searchCandidates = [];
    plState.loading = true;
    plState.error = '';
    plState.notice = '';
    plState.noticeKind = 'amber';
    plState.sourceMode = 'opendota';
    plState.d1ById = {};
    plState.d1Runs = [];
    plState.d1Matches = [];
    plState.d1TrackedStats = null;
    plState.odPending = true;
    plState.filterResult = 'all';
    plState.filterHero = '';
    plState.syncStatus = 'idle';
    plState.syncNote = '';
    plState.syncAid = numAid;
    renderPlayerDOM();

    if (forceRefresh && DC._odMemCache) {
      for (const k of Array.from(DC._odMemCache.keys())) {
        if (k.startsWith(`/players/${numAid}`)) DC._odMemCache.delete(k);
      }
    }
    const fullMatchQuery = `/players/${numAid}/matches?significant=0&game_mode=19&limit=150`
      + '&project=hero_id&project=duration&project=start_time&project=deaths&project=last_hits'
      + '&project=hero_healing&project=gold_per_min&project=level&project=version'
      + '&project=item_0&project=item_1&project=item_2&project=item_3&project=item_4&project=item_5';
    const lightMatchQuery = `/players/${numAid}/matches?significant=0&game_mode=19&limit=100`;

    let earlyD1Painted = false;
    let mainSettled = false;
    try {
      const profPromise = DC.fetchOpenDota(`/players/${numAid}`, 7000);
      const odFullPromise = DC.fetchOpenDota(fullMatchQuery, 9000);
      const d1Promise = DC.apiGet(`/api/player/${numAid}/runs`, 8000);
      const steamProfPromise = DC.apiGet(`/api/steam-profile/${numAid}`, 3500).catch(() => null);

      // Instant <300ms D1 (full win+loss history from player_items + runs) + Valve Steam Profile progressive render!
      Promise.all([d1Promise.catch(() => null), steamProfPromise]).then(([d1Val, spVal]) => {
        if (mainSettled || plState.accountId !== numAid || !plState.loading) return;
        const earlyCombined = absorbD1Payload(d1Val, numAid);
        const hasSteam = Boolean(spVal && spVal.ok && spVal.personaname);
        if (!earlyCombined.length && !hasSteam) return;
        if (earlyCombined.length) {
          plState.matches = earlyCombined;
        }
        const earlyName = (hasSteam && spVal.personaname) || extractNameFromD1Runs(plState.d1Runs, numAid);
        if (hasSteam && typeof spVal.loccountrycode === 'string') {
          steamCountryCache[String(numAid)] = spVal.loccountrycode.toLowerCase();
        }
        plState.profile = {
          profile: {
            account_id: numAid,
            personaname: earlyName || `玩家 #${numAid}`,
            avatar: (hasSteam && spVal.avatar) || '',
            avatarmedium: (hasSteam && spVal.avatarmedium) || '',
            avatarfull: (hasSteam && spVal.avatarfull) || '',
            profileurl: (hasSteam && spVal.profileurl) || '',
            loccountrycode: (hasSteam && spVal.loccountrycode) || '',
          },
        };
        plState.loading = false;
        plState.notice = earlyCombined.length
          ? '⚡ 已秒加载官方头像与本地 D1 实证战绩，正在后台核对最新场次…'
          : '⚡ 已秒加载官方 Steam 档案，正在拉取该玩家迷乱奇境对局记录…';
        plState.noticeKind = 'info';
        earlyD1Painted = true;
        renderPlayerDOM();
      }).catch(() => {});

      const [profRes, odFullRes, d1PlayerRes, steamProfRes] = await Promise.allSettled([
        profPromise,
        odFullPromise,
        d1Promise,
        steamProfPromise,
      ]);
      mainSettled = true;
      if (plState.accountId !== numAid) return;
      if (earlyD1Painted || (plState.notice && plState.notice.startsWith('⚡ 已秒加载'))) {
        plState.notice = '';
        plState.noticeKind = 'amber';
      }

      const d1Payload = d1PlayerRes.status === 'fulfilled' ? d1PlayerRes.value : null;
      const d1CombinedMatches = absorbD1Payload(d1Payload, numAid);

      const d1RecoveredName = extractNameFromD1Runs(plState.d1Runs, numAid);
      const spOk = steamProfRes.status === 'fulfilled' && steamProfRes.value && steamProfRes.value.ok ? steamProfRes.value : null;
      if (profRes.status === 'fulfilled' && profRes.value && profRes.value.profile) {
        plState.profile = profRes.value;
        if (spOk) {
          if (spOk.personaname) plState.profile.profile.personaname = spOk.personaname;
          if (spOk.avatarfull) plState.profile.profile.avatarfull = spOk.avatarfull;
          if (spOk.avatarmedium) plState.profile.profile.avatarmedium = spOk.avatarmedium;
          if (spOk.avatar) plState.profile.profile.avatar = spOk.avatar;
          if (spOk.profileurl) plState.profile.profile.profileurl = spOk.profileurl;
          if (typeof spOk.loccountrycode === 'string') {
            plState.profile.profile.loccountrycode = spOk.loccountrycode;
            steamCountryCache[String(numAid)] = spOk.loccountrycode.toLowerCase();
          }
        } else if (plState.profile.profile.loccountrycode) {
          steamCountryCache[String(numAid)] = String(plState.profile.profile.loccountrycode).toLowerCase();
        }
      } else {
        if (spOk && typeof spOk.loccountrycode === 'string') {
          steamCountryCache[String(numAid)] = spOk.loccountrycode.toLowerCase();
        }
        plState.profile = {
          profile: {
            account_id: numAid,
            personaname: (spOk && spOk.personaname) || d1RecoveredName || `玩家 #${numAid}`,
            avatar: (spOk && spOk.avatar) || '',
            avatarmedium: (spOk && spOk.avatarmedium) || '',
            avatarfull: (spOk && spOk.avatarfull) || '',
            profileurl: (spOk && spOk.profileurl) || '',
            loccountrycode: (spOk && spOk.loccountrycode) || '',
          },
        };
      }

      let rawOdMatches = null;
      let odFullFailed = false;
      let odFinalFailed = false;
      let odUsedLight = false;
      let odErrorMsg = '';

      if (odFullRes.status === 'fulfilled' && Array.isArray(odFullRes.value)) {
        rawOdMatches = odFullRes.value;
      } else {
        odFullFailed = true;
        odErrorMsg = (odFullRes.reason && odFullRes.reason.message) ? odFullRes.reason.message : 'HTTP 500';
        // Automatic single retry with lightweight query (no heavy project= params)
        try {
          const lightData = await DC.fetchOpenDota(lightMatchQuery, 7000);
          if (Array.isArray(lightData)) {
            rawOdMatches = lightData;
            odUsedLight = true;
          } else {
            odFinalFailed = true;
          }
        } catch (lightErr) {
          odFinalFailed = true;
          if (!odErrorMsg && lightErr && lightErr.message) odErrorMsg = lightErr.message;
        }
      }
      plState.odPending = false;

      // Filter to Midway of Madness matches (match_id >= 9000000000 and playable hero in Midway)
      const odMidwayMatches = (Array.isArray(rawOdMatches) ? rawOdMatches : [])
        .filter((m) => m && Number(m.match_id) >= MIN_MIDWAY_MATCH_ID && DC.HERO_ID_TO_SLUG[Number(m.hero_id)])
        .map((m) => {
          const isRadiant = Number(m.player_slot || 0) < 128;
          const win = isRadiant ? Boolean(m.radiant_win) : !Boolean(m.radiant_win);
          const itemKeys = [m.item_0, m.item_1, m.item_2, m.item_3, m.item_4, m.item_5]
            .map(resolveNumericItemKey)
            .filter(Boolean);
          return {
            match_id: String(m.match_id),
            hero_id: Number(m.hero_id),
            slug: DC.HERO_ID_TO_SLUG[Number(m.hero_id)],
            win,
            duration: Number(m.duration || 0),
            start_time: Number(m.start_time || 0),
            deaths: Number(m.deaths || 0),
            last_hits: Number(m.last_hits || 0),
            hero_healing: Number(m.hero_healing || 0),
            gpm: Number(m.gold_per_min || 0),
            level: Number(m.level || 0),
            version: m.version || null,
            rawItems: [m.item_0, m.item_1, m.item_2, m.item_3, m.item_4, m.item_5],
            items: itemKeys,
            fromD1: false,
          };
        });

      // Merge OpenDota matches with D1 full win+loss history (player_items + runs)
      const byMatchId = new Map();
      const d1MatchById = new Map(d1CombinedMatches.map((m) => [m.match_id, m]));
      odMidwayMatches.forEach((m) => {
        const d1Match = d1MatchById.get(m.match_id);
        if (d1Match) {
          if (!m.items.length && d1Match.items.length) m.items = d1Match.items;
          if (!m.gpm && d1Match.gpm) m.gpm = d1Match.gpm;
          if (!m.last_hits && d1Match.last_hits) m.last_hits = d1Match.last_hits;
          if (!m.hero_healing && d1Match.hero_healing) m.hero_healing = d1Match.hero_healing;
          if (!m.level && d1Match.level) m.level = d1Match.level;
          m.rawDmg = d1Match.rawDmg || 0;
          m.rawBossDmg = d1Match.rawBossDmg || 0;
        }
        byMatchId.set(m.match_id, m);
      });

      d1CombinedMatches.forEach((d1Match) => {
        if (!d1Match || !d1Match.match_id || byMatchId.has(d1Match.match_id)) return;
        byMatchId.set(d1Match.match_id, d1Match);
      });

      const mergedMatches = Array.from(byMatchId.values())
        .sort((a, b) => (b.start_time || 0) - (a.start_time || 0));

      plState.matches = mergedMatches;

      // Cross-query D1 /api/runs/by-ids for browser-fetched OpenDota matches not yet in d1ById
      const missingIds = odMidwayMatches
        .map((m) => m.match_id)
        .filter((mid) => !plState.d1ById[mid])
        .slice(0, 200);
      if (missingIds.length) {
        try {
          const byIdsRes = await DC.apiPost('/api/runs/by-ids', { match_ids: missingIds }, 12000);
          if (byIdsRes && Array.isArray(byIdsRes.runs)) {
            byIdsRes.runs.forEach((r) => {
              cacheRun(r);
              plState.d1ById[String(r.match_id)] = r;
            });
          }
          if (byIdsRes && byIdsRes.by_id) {
            Object.keys(byIdsRes.by_id).forEach((mid) => {
              if (!plState.d1ById[mid]) plState.d1ById[mid] = byIdsRes.by_id[mid];
            });
          }
          // Re-enrich newly matched D1 records (especially helpful if OpenDota used lightweight fallback)
          plState.matches.forEach((m) => {
            const d1Run = plState.d1ById[m.match_id];
            if (d1Run && (!m.items.length || !m.rawBossDmg)) {
              const d1Match = convertD1RunToPlayerMatch(d1Run, numAid);
              if (d1Match) {
                if (!m.items.length && d1Match.items.length) m.items = d1Match.items;
                if (!m.gpm && d1Match.gpm) m.gpm = d1Match.gpm;
                if (!m.last_hits && d1Match.last_hits) m.last_hits = d1Match.last_hits;
                if (!m.hero_healing && d1Match.hero_healing) m.hero_healing = d1Match.hero_healing;
                if (!m.level && d1Match.level) m.level = d1Match.level;
                if (!m.rawBossDmg && d1Match.rawBossDmg) m.rawBossDmg = d1Match.rawBossDmg;
              }
            }
          });
        } catch { /* non-fatal */ }
      }

      // Passive auto-save legit player into cloud 15-min tracker & trigger on-demand instant .dem sync if newer unverified matches exist!
      // Includes brand-new Valve WebAPI matches (0 OpenDota indexing lag!) discovered in <300ms via /api/steam-profile!
      if (numAid > 0) {
        DC.apiGet(`/api/lfg/detect?id=${encodeURIComponent(String(numAid))}`, 10000).catch(() => {});
        const valveFreshMids = (spOk && Array.isArray(spOk.recent_valve_midway_ids) ? spOk.recent_valve_midway_ids : [])
          .filter((mid) => {
            if (!mid) return false;
            if (plState.d1ById[mid] && Number(plState.d1ById[mid].difficulty || 0) >= 1) return false;
            // Skip known short (<10m) remakes/early wipes already in OpenDota/D1 history — instant_player_sync skips <600s!
            const known = byMatchId.get(String(mid));
            if (known && Number(known.duration || 0) > 0 && Number(known.duration) < 600) return false;
            return true;
          });
        const odUnverifiedMids = odMidwayMatches
          .filter((m) => m.duration >= 600 && (!plState.d1ById[m.match_id] || !Number(plState.d1ById[m.match_id].difficulty || 0)))
          .sort((a, b) => ((b.win ? 1 : 0) - (a.win ? 1 : 0)) || ((b.start_time || 0) - (a.start_time || 0)))
          .map((m) => m.match_id);
        const unverifiedMids = [...new Set([...valveFreshMids, ...odUnverifiedMids])].slice(0, 12);
        const shouldAutoSync = unverifiedMids.length > 0 || (spOk?.public_match_data !== false && odMidwayMatches.length === 0 && plState.d1Runs.length === 0);
        if (shouldAutoSync) {
          setTimeout(() => {
            if (plState.accountId === numAid && DC.state.route === 'player') {
              triggerInstantPlayerSync(numAid, unverifiedMids, false);
            }
          }, 150);
        }
      }

      // Fire-and-forget passive enrichment of global item winrate dataset (only when full items came from OpenDota)
      const odWithItems = odMidwayMatches.filter((m) => m.items && m.items.length > 0);
      if (odWithItems.length && !odUsedLight) {
        DC.apiPost('/api/ingest/player-items', {
          account_id: numAid,
          items: odWithItems.slice(0, 80).map((m) => ({
            match_id: m.match_id,
            account_id: numAid,
            hero_id: m.hero_id,
            win: m.win ? 1 : 0,
            duration_sec: m.duration,
            start_time: m.start_time,
            deaths: m.deaths,
            last_hits: m.last_hits,
            hero_healing: m.hero_healing,
            gpm: m.gpm,
            level: m.level,
            version: m.version,
            items: m.items,
          })),
        }, 8000).catch(() => {});
      }

      // Honest fallback/notice status logic
      const statusMatch = String(odErrorMsg || '').match(/HTTP\s*\d+/i);
      const statusTag = statusMatch ? statusMatch[0].toUpperCase() : 'HTTP 500';

      const d1TotalCount = d1CombinedMatches.length;
      if (spOk && spOk.public_match_data === false) {
        plState.sourceMode = d1TotalCount > 0 ? 'd1_private' : 'private';
        plState.noticeKind = 'amber';
        plState.notice = d1TotalCount > 0
          ? `🔒 Valve 官方接口确认该账号已关闭 Dota 2「公开比赛数据」，无法自动拉取最新个人对局；以下展示本站 D1 通过 .dem 穿透收录的 ${d1TotalCount} 局实证战绩。如需同步最新局，请开启公开战绩或去「榜单页」粘贴 10 位录像编号！`
          : `🔒 Valve 官方接口确认该账号已关闭 Dota 2「公开比赛数据」，因此系统无法自动拉取其个人对局列表。请在游戏内开启「设置 → 社交 → 公开比赛数据」，或直接前往「榜单页」粘贴 10 位录像编号 20 秒穿透上榜！`;
      } else if (odFinalFailed && d1TotalCount > 0) {
        plState.sourceMode = 'd1_fallback';
        plState.noticeKind = 'amber';
        plState.notice = `OpenDota 接口暂时波动 (${statusTag})，已自动切换展示本站 Cloudflare D1 收录的 ${d1TotalCount} 局实测战绩`;
      } else if (!odFinalFailed && odMidwayMatches.length === 0 && d1TotalCount > 0) {
        plState.sourceMode = 'd1_private';
        plState.noticeKind = 'amber';
        plState.notice = `该账号可能未在 Dota 2 游戏内勾选「设置 → 社交 → 公开比赛数据」，因此公开接口无法拉取最新场次；以下展示本站 D1 已通过 .dem 穿透收录的 ${d1TotalCount} 局实证战绩。如需同步最新对局，请开启公开战绩或去「榜单页」粘贴 10 位录像编号！`;
      } else if (odFullFailed && odUsedLight) {
        plState.sourceMode = 'opendota_light';
        plState.noticeKind = 'info';
        plState.notice = d1TotalCount > 0
          ? `OpenDota 详情投影接口暂时波动 (${statusTag})，已自动切换轻量接口并融合本站 D1 收录的 ${d1TotalCount} 局实测出装与战报。`
          : `OpenDota 详情投影接口暂时波动 (${statusTag})，已自动切换轻量接口拉取最近 ${odMidwayMatches.length} 局基础战绩。`;
      } else if (!mergedMatches.length && odFinalFailed) {
        plState.error = `OpenDota 公开接口暂时波动 (${statusTag}) 且本站 D1 暂未收录该玩家对局，请稍后重试。`;
      }
    } catch (err) {
      plState.error = err && err.message ? err.message : '加载玩家战绩失败';
    } finally {
      plState.odPending = false;
      plState.loading = false;
      if (plContainer && DC.state.route === 'player') renderPlayerDOM();
    }
  }

  async function pushPlayerMatchToLeaderboard(matchId) {
    const mid = String(matchId || '').replace(/\D/g, '');
    if (!mid) return;
    plState.pushingId = mid;
    renderPlayerDOM();
    try {
      let odMatch = null;
      try {
        odMatch = await DC.fetchOpenDota(`/matches/${mid}`, 14000);
      } catch { /* fallback */ }
      const res = await DC.apiPost('/api/import', { match_id: mid, od_match: odMatch }, 20000);
      if (res && res.ok && res.run) {
        cacheRun(res.run);
        plState.d1ById[mid] = res.run;
        DC.toast(`对局 #${mid} 已成功推送上榜！`, 'success');
        openRunReport(res.run);
      } else {
        throw new Error((res && res.error) || '推送失败');
      }
    } catch (err) {
      DC.toast(`推送上榜失败：${err && err.message ? err.message : String(err)}`, 'error', 4200);
    } finally {
      plState.pushingId = '';
      renderPlayerDOM();
    }
  }

  function computePlayerStats() {
    const list = plState.matches;
    const total = list.length;
    const wins = list.filter((m) => m.win);
    const losses = total - wins.length;
    const wr = total > 0 ? (wins.length / total) * 100 : 0;
    const hasD1LossCoverage = (Array.isArray(plState.d1Matches) && plState.d1Matches.some((x) => x && !x.win))
      || Boolean(plState.d1TrackedStats && Number(plState.d1TrackedStats.total_games || 0) > Number(plState.d1TrackedStats.wins || 0));
    // Never falsely claim "100.0% win rate" when we only have win-only D1 runs (before OpenDota resolves or on private/fallback without loss records)
    const winRateIncomplete = Boolean(
      total > 0
      && losses === 0
      && (plState.odPending || ((plState.sourceMode === 'd1_fallback' || plState.sourceMode === 'd1_private') && !hasD1LossCoverage))
    );
    const fastestWin = wins.filter((m) => m.duration >= 600).reduce((best, m) => (!best || m.duration < best.duration ? m : best), null);
    const maxHeal = list.reduce((mx, m) => Math.max(mx, m.hero_healing || 0), 0);
    const maxGpm = list.reduce((mx, m) => Math.max(mx, m.gpm || 0), 0);
    const d1Map = new Map();
    plState.d1Runs.forEach((r) => { if (r && r.match_id) d1Map.set(String(r.match_id), r); });
    Object.values(plState.d1ById).forEach((r) => { if (r && r.match_id) d1Map.set(String(r.match_id), r); });
    const d1Count = d1Map.size;
    const matchById = new Map(list.map((m) => [String(m.match_id), m]));
    let maxVerifiedDiff = 0;
    let maxDiffRun = null;
    let maxAnyVerifiedDiff = 0;
    d1Map.forEach((r) => {
      const d = Number(r.difficulty || 0);
      if (d < 1) return;
      if (d > maxAnyVerifiedDiff) maxAnyVerifiedDiff = d;
      const m = matchById.get(String(r.match_id));
      const isWin = m ? Boolean(m.win) : (r.radiant_win !== false && r.radiantWin !== false);
      if (isWin && d > maxVerifiedDiff) {
        maxVerifiedDiff = d;
        maxDiffRun = r;
      }
    });
    const unverifiedRecentWins = wins.slice(0, 10).filter((m) => {
      const r = d1Map.get(String(m.match_id));
      return !r || Number(r.difficulty || 0) < 1;
    }).length;

    const byHero = {};
    list.forEach((m) => {
      if (!byHero[m.slug]) byHero[m.slug] = { slug: m.slug, games: 0, wins: 0, fastest: 0 };
      const b = byHero[m.slug];
      b.games++;
      if (m.win) {
        b.wins++;
        if (m.duration >= 600 && (!b.fastest || m.duration < b.fastest)) b.fastest = m.duration;
      }
    });
    const favHeroes = Object.values(byHero)
      .sort((a, b) => b.games - a.games || b.wins - a.wins)
      .slice(0, 8);

    return { total, winCount: wins.length, losses, wr, winRateIncomplete, fastestWin, maxHeal, maxGpm, d1Count, maxVerifiedDiff, maxAnyVerifiedDiff, maxDiffRun, unverifiedRecentWins, favHeroes };
  }

  function renderPlayerDOM() {
    if (!plContainer) return;
    const savedFocus = saveContainerFocus(plContainer);
    const st = computePlayerStats();
    const prof = (plState.profile && plState.profile.profile) || null;
    const pName = prof ? (DC.cleanName(prof.personaname) || `玩家 #${plState.accountId}`) : (plState.accountId ? `玩家 #${plState.accountId}` : '');
    const rankTier = plState.profile && plState.profile.rank_tier;

    const filteredMatches = plState.matches
      .filter((m) => plState.filterResult === 'all' || (plState.filterResult === 'win' ? m.win : !m.win))
      .filter((m) => !plState.filterHero || m.slug === plState.filterHero);

    const playedHeroSlugs = [...new Set(plState.matches.map((m) => m.slug))];

    plContainer.innerHTML = `
      <div class="section-head">
        <div>
          <div class="section-kicker">PERSONAL DOSSIER · ZERO-QUOTA BROWSER-DIRECT LOOKUP</div>
          <h1 class="section-title">个人迷乱奇境战绩查询 · Steam 好友码 / 昵称</h1>
          <p class="section-sub">直连 Valve 官方 Steam API + OpenDota + 本站 Cloudflare D1 深度录像库，实时拉取迷乱奇境战绩与官方 .dem 实证难度，胜局一键推送上榜。</p>
        </div>
      </div>

      <!-- Hero Search Deck -->
      <div class="theater-frame pl-search-deck">
        <div class="flex-between" style="flex-wrap:wrap;gap:8px">
          <strong class="display-title text-gold-bright" style="font-size:15.5px">🔎 输入 Dota 2 好友码 (32位) · Steam64 ID (17位 / 主页链接) · 玩家昵称</strong>
          <span class="tag-pill text-emerald">直连免配额 · 自动识别格式</span>
        </div>
        <div class="pl-search-row">
          <input type="search" id="pl-search-input" class="dc-input" value="${DC.esc(plState.query)}" placeholder="例如：359749304、76561198320015032、steamcommunity.com/profiles/... 或昵称" style="flex:1;min-width:250px;height:40px;font-size:14px">
          <button type="button" class="btn-gold" id="pl-search-btn" style="height:40px"${plState.loading || plState.searchingNick ? ' disabled' : ''}>
            ${plState.loading || plState.searchingNick ? '⏳ 查询中…' : '🔍 立即查询战绩'}
          </button>
        </div>
        <div class="pl-kings-hall">
          <div class="pl-kings-head">
            <span class="pl-kings-heading">👑 迷乱之王殿堂 · 全球前三车队（一键直查）</span>
            <span class="pl-kings-live">实时同步天梯前三</span>
          </div>
          <div class="pl-kings-rows">
            ${midwayKingsState.squads.map((sq) => {
              const rankIco = sq.rank === 1 ? '👑' : sq.rank === 2 ? '🥈' : '🥉';
              const isNonZh = DC.state && DC.state.lang && DC.state.lang !== 'zh';
              return `
                <div class="pl-king-row is-rank-${sq.rank}">
                  <div class="pl-king-tier">
                    <span class="pl-king-medal" data-no-i18n>${rankIco} #${sq.rank}</span>
                    <span class="pl-king-title">${DC.esc(sq.titleZh)}</span>
                    <span class="pl-king-diff tabular">${isNonZh ? `D${sq.diff}` : `难 ${sq.diff}`}</span>
                  </div>
                  <div class="pl-king-pills">
                    ${sq.members.map((m) => {
                      const disp = (isNonZh && m.enName) ? m.enName : m.name;
                      return `<button type="button" class="pill-tab pl-king-pill is-rank-${sq.rank}${plState.accountId === m.id ? ' is-active' : ''}" data-pl-demo="${m.id}" data-no-i18n title="${DC.esc(disp)} #${m.id}"><span class="pl-king-pname">${DC.esc(disp)}</span><span class="pl-king-pid tabular">#${m.id}</span></button>`;
                    }).join('')}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
        <div class="flex-wrap" style="margin-top:8px">
          <span class="text-gold" style="font-size:12px;font-weight:700">🏆 热门职业选手 & 主播速查：</span>
          ${[
            { id: 359749304, label: '大肥鹅Q #359749304', enLabel: 'bigfatpenguinQ #359749304' },
            { id: 86784524, label: '[OB] 老菜' },
            { id: 90137663, label: '[OB] Zhou' },
            { id: 90892194, label: '[OB] LongDD' },
            { id: 90045009, label: '[OB] YYF 枫哥' },
            { id: 157475523, label: '[XG] XinQ' },
            { id: 137129583, label: '[XG] Xm' },
            { id: 207829314, label: 'BoBoKa' },
            { id: 106863163, label: '[OB] Somnus' },
            { id: 94054712, label: 'Topson' },
            { id: 321580662, label: '[TSpirit] Yatoro' },
          ].map((d) => {
            const isNonZh = DC.state && DC.state.lang && DC.state.lang !== 'zh';
            const lbl = (isNonZh && d.enLabel) ? d.enLabel : d.label;
            return `<button type="button" class="pill-tab${plState.accountId === d.id ? ' is-active' : ''}" data-pl-demo="${d.id}" data-no-i18n>${DC.esc(lbl)}</button>`;
          }).join('')}
        </div>

        <div class="pl-privacy-tip">
          <span aria-hidden="true" style="flex-shrink:0">🔒</span>
          <div>
            <strong>查不到最新战况或刚通关的层数？</strong>请确认 Dota 2 客户端已开启「<strong>设置 → 社交 → 公开比赛数据</strong>」——若未公开战绩，第三方接口无法直接拉取个人最新对局列表。你也可以直接前往 <a href="#/leaderboard">🏆 榜单页 · 单局录像分析</a> 粘贴任意 <strong>10 位录像编号</strong>，20 秒官方 .dem 穿透还原并自动实证上榜！
          </div>
        </div>

        ${plState.searchCandidates.length ? `
          <div style="margin-top:14px">
            <div class="text-gold" style="font-size:12px;font-weight:700;margin-bottom:6px">找到以下匹配昵称的玩家，点击查看战绩：</div>
            <div class="pl-dropdown">
              ${plState.searchCandidates.map((c) => `
                <button type="button" class="pl-cand-btn" data-pl-pick="${DC.esc(c.account_id)}">
                  <img src="${DC.esc(c.avatarfull || 'art/brand/emblem_act2.webp')}" alt="" loading="lazy">
                  <div style="min-width:0;flex:1">
                    <div style="font-weight:700;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${DC.esc(DC.cleanName(c.personaname) || `#${c.account_id}`)}</div>
                    <div class="text-muted tabular" style="font-size:11px">好友码 #${DC.esc(c.account_id)}</div>
                  </div>
                </button>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>

      ${plState.notice ? `
        <div class="pl-notice-banner ${plState.noticeKind === 'info' ? 'is-info' : 'is-amber'}" role="status">
          <span aria-hidden="true">${plState.noticeKind === 'info' ? 'ℹ️' : '⚡'}</span>
          <span>${DC.esc(plState.notice)}</span>
        </div>
      ` : ''}

      ${plState.error ? `<div class="error-state" style="margin-bottom:16px">${DC.esc(plState.error)}</div>` : ''}

      ${plState.loading ? `
        <div class="theater-frame card-pad">
          <div class="flex-row" style="margin-bottom:16px">
            <div class="skeleton-pulse" style="width:68px;height:68px;border-radius:14px"></div>
            <div style="flex:1">
              <div class="skeleton-pulse" style="height:22px;width:220px;margin-bottom:8px"></div>
              <div class="skeleton-pulse" style="height:14px;width:320px"></div>
            </div>
          </div>
          <div class="kpi-grid">
            <div class="skeleton-pulse" style="height:76px"></div>
            <div class="skeleton-pulse" style="height:76px"></div>
            <div class="skeleton-pulse" style="height:76px"></div>
            <div class="skeleton-pulse" style="height:76px"></div>
          </div>
        </div>
      ` : !plState.accountId ? `
        <div class="empty-state theater-frame">
          <h2 class="display-title text-gold-bright" style="font-size:20px;margin-bottom:8px">输入你的 Steam 好友码或点击上方示例玩家</h2>
          <p class="text-dim" style="max-width:560px;margin:0 auto">支持在 Dota 2 个人资料中复制的 32 位好友码（如 <code class="text-gold">359749304</code>）、17 位 Steam64 ID 或直接搜索昵称，自动解析你所有的迷乱奇境英雄胜率、最终 6 格出装并一键推送上榜。</p>
        </div>
      ` : `
        <!-- Profile Header -->
        <div class="theater-frame pl-profile-head">
          <div class="flex-row" style="gap:14px">
            <img class="pl-avatar" src="${DC.esc((prof && prof.avatarfull) || 'art/brand/emblem_act2.webp')}" alt="${DC.esc(pName)}">
            <div>
              <div class="flex-wrap" style="gap:8px">
                <h2 class="display-title text-gold-bright" style="font-size:22px" data-no-i18n>${DC.esc(pName)}</h2>
                ${(() => { const ci = resolvePlayerCountry(plState.accountId, prof && prof.loccountrycode); return `<span class="tag-pill" style="font-size:11.5px;padding:2px 8px;color:var(--text)" title="${DC.esc(ci.tip)}">${ci.flag} ${DC.esc(ci.badgeLabel)}</span>`; })()}
                ${DC.renderProBadge(plState.accountId)}
                ${DC.renderSponsorBadge(plState.accountId)}
                <span class="tag-pill text-gold tabular">ID #${DC.esc(plState.accountId)}</span>
                ${rankTier ? `<span class="tag-pill text-cyan">${DC.esc(formatRankTier(rankTier))}</span>` : ''}
                ${st.maxVerifiedDiff > 0 ? `<span class="lb-diff-gold" title="Cloudflare D1 录像精校实证最高通关难度">🏆 最高已定级通关：难 ${st.maxVerifiedDiff}${st.maxDiffRun && st.maxDiffRun.diffVerified ? ' ✓' : ''}</span>` : ''}
                ${(() => {
                  const pctInfo = st.maxVerifiedDiff > 0 ? evalDifficultyPercentile(st.maxVerifiedDiff) : null;
                  if (!pctInfo) return '';
                  const nxtHtml = pctInfo.nextMilestone
                    ? `<span class="tag-pill" style="font-size:11px;color:#fde68a;border-color:rgba(250,204,21,0.38);background:rgba(250,204,21,0.1)" title="通关难 ${pctInfo.nextMilestone.diff} 即可晋级">🎯 距${pctInfo.nextMilestone.label}还差 ${pctInfo.nextMilestone.gap} 难</span>`
                    : '';
                  return `<span class="pl-pct-badge tabular" style="border-color:${pctInfo.color}66;color:${pctInfo.color}" title="基于全库 ${DC.fmtNum(pctInfo.total)} 位独立录像实证通关玩家统计">🏅 ${pctInfo.tierName} · 超越 ${pctInfo.fmtBeat}% 玩家</span>${nxtHtml}`;
                })()}
                ${st.maxAnyVerifiedDiff > st.maxVerifiedDiff ? `<span class="tag-pill text-cyan" title="Cloudflare D1 录像实证已挑战难度">🔥 实证最高冲层：难 ${st.maxAnyVerifiedDiff}</span>` : ''}
              </div>
              <div class="flex-wrap" style="margin-top:8px">
                ${prof && prof.profileurl ? `<a href="${DC.esc(prof.profileurl)}" target="_blank" rel="noopener" class="btn-ghost btn-xs">Steam 主页 ↗</a>` : ''}
                <a href="https://www.opendota.com/players/${DC.esc(plState.accountId)}" target="_blank" rel="noopener" class="btn-ghost btn-xs">OpenDota ↗</a>
                ${DC.getPro(plState.accountId) ? `<a href="${DC.esc(DC.getPro(plState.accountId).liquipedia)}" target="_blank" rel="noopener" class="btn-ghost btn-xs" style="color:#7dd3fc">Liquipedia 百科 ↗</a>` : ''}
              </div>
            </div>
          </div>
          <div class="flex-wrap" style="gap:8px">
            <button type="button" class="btn-gold btn-sm" id="pl-share-card-btn">📸 生成战绩海报图</button>
            <button type="button" class="btn-ghost btn-sm" id="pl-overlay-btn" style="border-color:rgba(56,189,248,0.48);color:#7dd3fc">📺 直播间挂件</button>
            <button type="button" class="btn-ghost btn-sm" id="pl-instant-sync-btn"${plState.syncStatus === 'running' ? ' disabled' : ''}>
              ${plState.syncStatus === 'running' ? '⏳ 云端解包中…' : '⚡ 实时同步最新录像'}
            </button>
            <button type="button" class="btn-ghost btn-sm" id="pl-copy-link-btn">🔗 复制战绩链接</button>
            <button type="button" class="btn-ghost btn-sm" id="pl-refresh-btn">🔄 刷新战绩</button>
          </div>
        </div>

        ${plState.syncAid === plState.accountId && plState.syncStatus !== 'idle' && plState.syncNote ? `
          <div class="pl-notice-banner ${plState.syncStatus === 'done' ? 'is-info' : 'is-amber'}" role="status" style="margin-bottom:14px">
            <span aria-hidden="true">${plState.syncStatus === 'running' ? '⚡' : (plState.syncStatus === 'done' ? '✅' : 'ℹ️')}</span>
            <span>${DC.esc(plState.syncNote)}</span>
          </div>
        ` : ''}

        <!-- 6 Personal KPIs -->
        <div class="pl-kpi-6">
          <div class="kpi-card">
            <span class="kpi-label">迷乱总场次</span>
            <span class="kpi-value">${DC.fmtNum(st.total)}</span>
            <span class="kpi-sub">${(plState.sourceMode === 'd1_fallback' || plState.sourceMode === 'd1_private') ? 'Cloudflare D1 实测收录' : 'OpenDota + D1 融合检索'}</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">胜 / 负 (真实胜率)</span>
            <span class="kpi-value" style="color:${st.winRateIncomplete ? 'var(--gold-bright)' : (st.wr >= 55 ? 'var(--emerald)' : st.wr >= 40 ? 'var(--gold-bright)' : 'var(--crimson-bright)')}">${st.winRateIncomplete ? (plState.odPending ? '核对中…' : '仅含胜局') : (st.total ? `${st.wr.toFixed(1)}%` : '—')}</span>
            <span class="kpi-sub">${st.winRateIncomplete ? (plState.odPending ? `已加载 ${st.winCount} 胜，正在核对完整胜负…` : `D1 仅收录 ${st.winCount} 胜（未含败局）`) : `${st.winCount} 胜 / ${st.losses} 负`}</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">最快通关时间</span>
            <span class="kpi-value">${st.fastestWin ? DC.fmtTime(st.fastestWin.duration) : '—'}</span>
            <span class="kpi-sub">${st.fastestWin && DC.heroBySlug[st.fastestWin.slug] ? DC.esc(DC.heroBySlug[st.fastestWin.slug].cn) : '暂无胜局'}</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">最高单局治疗</span>
            <span class="kpi-value nw-nowrap" style="color:var(--emerald)">${st.maxHeal > 0 ? DC.fmtCompact(st.maxHeal) : '—'}</span>
            <span class="kpi-sub">单局 hero_healing</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">最高 GPM</span>
            <span class="kpi-value">${st.maxGpm > 0 ? DC.fmtNum(st.maxGpm) : '—'}</span>
            <span class="kpi-sub">单局最高刷钱速率</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">${st.maxVerifiedDiff > 0 ? '最高已定级通关难度' : (st.maxAnyVerifiedDiff > 0 ? '最高实证冲层难度' : '已入库深度战绩')}</span>
            <span class="kpi-value" style="color:${(st.maxVerifiedDiff > 0 || st.maxAnyVerifiedDiff > 0) ? 'var(--gold-bright)' : 'var(--cyan)'}">${st.maxVerifiedDiff > 0 ? `难 ${st.maxVerifiedDiff}${st.maxDiffRun && st.maxDiffRun.diffVerified ? ' ✓' : ''}` : (st.maxAnyVerifiedDiff > 0 ? `难 ${st.maxAnyVerifiedDiff}` : DC.fmtNum(st.d1Count))}</span>
            <span class="kpi-sub">${st.maxAnyVerifiedDiff > st.maxVerifiedDiff ? `最高冲层 难${st.maxAnyVerifiedDiff} · ` : ''}D1 收录 ${DC.fmtNum(st.d1Count)} 局${st.unverifiedRecentWins > 0 ? ` · ${st.unverifiedRecentWins} 场新胜局云端解析中` : ''}</span>
          </div>
        </div>
        ${st.total > 0 && !(typeof DC.getSponsor === 'function' && DC.getSponsor(plState.accountId)) ? `
          <div class="gratitude-strip" style="margin-bottom:14px">
            <span>✨ 喜欢你的个人战绩主页与 1200×630 高清名片？请站长喝杯奶茶，永久点亮「暗金流光名片框 + 专属赞助徽章」</span>
            <button type="button" class="gratitude-strip-btn" data-open-sponsor>☕ 解锁暗金名片框</button>
          </div>
        ` : ''}

        <!-- Favorite Midway Heroes Strip -->
        ${st.favHeroes.length ? `
          <div style="margin-bottom:18px">
            <div class="flex-between" style="margin-bottom:10px">
              <strong class="display-title text-gold-bright" style="font-size:15px">⭐ 最常使用迷乱英雄（Top ${st.favHeroes.length} · 点击按英雄筛选对局）</strong>
              ${plState.filterHero ? '<button type="button" class="btn-ghost btn-xs" data-pl-clear-hero>清除英雄筛选</button>' : ''}
            </div>
            <div class="pl-fav-grid">
              ${st.favHeroes.map((fh) => {
                const h = DC.heroBySlug[fh.slug];
                if (!h) return '';
                const wr = fh.games > 0 ? (fh.wins / fh.games) * 100 : 0;
                const wrCls = st.winRateIncomplete ? 'wr-mid' : (wr >= 60 ? 'wr-high' : wr >= 45 ? 'wr-mid' : 'wr-low');
                const active = plState.filterHero === fh.slug;
                const heroCardImg = h.vert_icon || h.icon;
                return `
                  <button type="button" class="hero-card-v${active ? ' is-active' : ''}" data-pl-fhero="${DC.esc(fh.slug)}" ${DC.tipAttrs('hero', fh.slug)}>
                    ${heroCardImg ? `<img class="hcv-img" src="${DC.esc(heroCardImg)}" alt="${DC.esc(h.cn)}" loading="lazy">` : ''}
                    <div class="hcv-vignette"></div>
                    <div class="hcv-top">
                      <span class="wr-pill ${wrCls}">${st.winRateIncomplete ? `${fh.wins}胜` : `${wr.toFixed(0)}%`}</span>
                      <span class="unlock-badge is-cog">${fh.games}场</span>
                    </div>
                    <div class="hcv-bottom">
                      <div class="hcv-name">${DC.nameHtml(h)}</div>
                      <div class="hcv-meta">
                        <span class="text-emerald">${st.winRateIncomplete ? `${fh.wins} 胜` : `${fh.wins}W-${fh.games - fh.wins}L`}</span>
                        <span class="text-gold">${fh.fastest ? DC.fmtTime(fh.fastest) : '—'}</span>
                      </div>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Filterable Match History Table -->
        <div class="filter-bar">
          <div class="pill-tabs">
            ${[
              ['all', `全部 (${st.total})`],
              ['win', `仅胜局 (${st.winCount})`],
              ['loss', `仅败局 (${st.losses})`],
            ].map(([k, lbl]) => `<button type="button" class="pill-tab${plState.filterResult === k ? ' is-active' : ''}" data-pl-res="${k}">${lbl}</button>`).join('')}
          </div>
          <select id="pl-hero-sel" class="dc-select">
            <option value="">全部已玩英雄 (${playedHeroSlugs.length})</option>
            ${playedHeroSlugs.map((slug) => {
              const h = DC.heroBySlug[slug];
              return `<option value="${DC.esc(slug)}"${plState.filterHero === slug ? ' selected' : ''}>${DC.esc(h ? h.cn : slug)}</option>`;
            }).join('')}
          </select>
          <span class="tag-pill text-gold tabular" style="margin-left:auto">当前显示 ${filteredMatches.length} 场</span>
        </div>

        ${!filteredMatches.length ? `
          <div class="empty-state">
            ${plState.matches.length
              ? '当前筛选下无匹配对局。'
              : `<div>暂未查到该玩家的迷乱奇境公开对局记录，可能因游戏内<strong>未开启「公开比赛数据」</strong>导致接口无法拉取最新战况。</div>
                 <div class="text-dim" style="font-size:12.5px;margin-top:8px">✅ 解决方法：① 在 Dota 2 勾选「<strong>设置 → 社交 → 公开比赛数据</strong>」后再打一局即可自动同步；② 或直接粘贴 10 位录像编号 20 秒官方 .dem 穿透上榜！</div>
                 <div style="margin-top:12px"><a href="#/leaderboard" class="btn-gold btn-xs">🔬 去榜单页粘贴录像编号 20 秒穿透上榜 →</a></div>`}
          </div>
        ` : `
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th style="width:68px">胜负</th>
                  <th>英雄 / 等级</th>
                  <th>时长 / 时间</th>
                  <th>数据（死 / 刀 / GPM / 奶）</th>
                  <th>6 格终局出装</th>
                  <th style="text-align:right">榜单状态 / 操作</th>
                </tr>
              </thead>
              <tbody>
                ${filteredMatches.map((m) => {
                  const h = DC.heroBySlug[m.slug];
                  const d1 = plState.d1ById[m.match_id];
                  const isPushing = plState.pushingId === m.match_id;
                  const itemsHtml = m.items.length
                    ? `<div class="pl-item-row">${m.items.map((iid) => {
                      const it = DC.itemById[iid];
                      if (it && it.icon) {
                        return `<img class="pl-item-ico" src="${DC.esc(it.icon)}" alt="${DC.esc(it.cn)}" loading="lazy" data-open-recipe="${DC.esc(it.id)}" ${DC.tipAttrs(it.kind === 'antique' ? 'antique' : 'item', it.id)}>`;
                      }
                      const ent = DC.entryById[iid];
                      if (ent && ent.icon) {
                        return `<img class="pl-item-ico" src="${DC.esc(ent.icon)}" alt="${DC.esc(ent.title)}" loading="lazy" ${DC.tipAttrs('entry', ent.id)}>`;
                      }
                      return `<span class="tag-pill" style="font-size:10.5px;padding:1px 6px">${DC.esc(String(iid).replace(/^item_/, ''))}</span>`;
                    }).join('')}</div>`
                    : '<span class="text-muted" style="font-size:11.5px">—</span>';

                  let actionHtml = '<span class="text-muted" style="font-size:11.5px">未通关</span>';
                  if (d1) {
                    const diffNum = Number(d1.difficulty || 0);
                    const isAgh = String(d1.boss || '').includes('阿哈利姆') || String(d1.boss || '').toLowerCase().includes('aghanim');
                    const diffPill = diffNum > 0
                      ? `<span class="lb-diff-gold nw-nowrap">难 ${diffNum}${d1.diffVerified ? ' ✓' : ''}</span>`
                      : (isAgh
                        ? '<span class="lb-diff-violet nw-nowrap">难6+ (阿哈利姆)</span>'
                        : '<span class="lb-diff-live nw-nowrap">未定级</span>');
                    const bossVal = Number(m.rawBossDmg || d1.totalBossDmg || 0);
                    const bossPill = bossVal > 0 ? `<span class="gem-badge-stat nw-nowrap">真Boss ${DC.fmtCompact(bossVal)}</span>` : '';
                    actionHtml = `
                      <div class="flex-row" style="justify-content:flex-end;gap:6px;flex-wrap:wrap">
                        ${diffPill}
                        ${bossPill}
                        <button type="button" class="btn-ghost btn-xs" style="white-space:nowrap" data-pl-open-run="${DC.esc(m.match_id)}">战报详情 →</button>
                      </div>
                    `;
                  } else if (m.win) {
                    actionHtml = `
                      <button type="button" class="btn-gold btn-xs" style="white-space:nowrap" data-pl-push="${DC.esc(m.match_id)}"${isPushing ? ' disabled' : ''}>
                        ${isPushing ? '⏳ 推送中…' : '🚀 推送上榜'}
                      </button>
                    `;
                  }

                  return `
                    <tr>
                      <td><span class="pl-win-pill ${m.win ? 'is-win' : 'is-loss'}">${m.win ? '胜' : '负'}</span></td>
                      <td>
                        <div class="flex-row" style="gap:8px">
                          ${h && h.icon ? `<img class="lb-hero-ava" src="${DC.esc(h.icon)}" alt="" loading="lazy" ${DC.tipAttrs('hero', h.slug)}>` : ''}
                          <div>
                            <div style="font-weight:700">${h ? DC.nameHtml(h) : DC.esc(m.slug)}</div>
                            <div style="font-size:11px;color:var(--text-muted)">Lv.${m.level || '—'} · #${DC.esc(m.match_id)}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div class="tabular nw-nowrap" style="font-weight:700;color:var(--gold-bright)">${DC.fmtTime(m.duration)}</div>
                        <div style="font-size:11px;color:var(--text-muted)">${DC.timeAgo(m.start_time)}</div>
                      </td>
                      <td class="tabular" style="font-size:12px">
                        <span class="text-crimson nw-nowrap">${m.deaths}死</span> · <span class="nw-nowrap">${DC.fmtNum(m.last_hits)}刀</span> · <span class="text-gold nw-nowrap">${m.gpm ? `${m.gpm}G` : '—'}</span>
                        ${m.hero_healing > 0 ? `<div class="nw-nowrap" style="font-size:11px;color:var(--emerald)">治疗 ${DC.fmtCompact(m.hero_healing)}</div>` : ''}
                      </td>
                      <td>${itemsHtml}</td>
                      <td style="text-align:right">${actionHtml}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        `}
      `}
    `;

    bindPlayerEvents();
    if (plContainer && window.DC_I18N && DC.state && DC.state.lang && DC.state.lang !== 'zh') {
      window.DC_I18N.translateDom(plContainer);
    }
    restoreContainerFocus(plContainer, savedFocus);
  }

  // --------------------------------------------------------------------------
  // 1-Click 1200x630 Player Share Card PNG Generator (with WeChat QR + KOOK)
  // --------------------------------------------------------------------------
  function loadCardImage(src, useCors = false) {
    return new Promise((resolve) => {
      if (!src) { resolve(null); return; }
      const img = new Image();
      if (useCors) img.crossOrigin = 'anonymous';
      const timer = setTimeout(() => resolve(null), 5000);
      img.onload = () => { clearTimeout(timer); resolve(img); };
      img.onerror = () => { clearTimeout(timer); resolve(null); };
      img.src = src;
    });
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function computePlayerReportTitle(st, pctInfo, isIntl) {
    const peak = st.maxVerifiedDiff > 0 ? st.maxVerifiedDiff : st.maxAnyVerifiedDiff;
    if (peak >= 90) {
      return {
        label: isIntl ? '👑 THE MIDWAY KING' : '👑 迷乱之王 · 难90+ 巅峰',
        bg0: 'rgba(225, 29, 72, 0.52)', bg1: 'rgba(245, 158, 11, 0.45)',
        border: '#fde68a', text: '#fffbeb',
      };
    }
    if (peak >= 70) {
      return {
        label: isIntl ? '🔥 INSANITY OVERLORD' : '🔥 绝境主宰 · 难70+',
        bg0: 'rgba(234, 88, 12, 0.48)', bg1: 'rgba(217, 119, 6, 0.42)',
        border: '#fdba74', text: '#fff7ed',
      };
    }
    if (peak >= 50) {
      return {
        label: isIntl ? '⚔️ HIGH-DIFF TITAN' : '⚔️ 难50+ 狂欢霸主',
        bg0: 'rgba(147, 51, 234, 0.48)', bg1: 'rgba(217, 119, 6, 0.36)',
        border: '#e9d5ff', text: '#faf5ff',
      };
    }
    if (peak >= 30 || (pctInfo && pctInfo.topPct <= 1.0)) {
      return {
        label: isIntl ? '💎 ELITE CONQUEROR' : '💎 高难破局者 · 前1%',
        bg0: 'rgba(124, 58, 237, 0.44)', bg1: 'rgba(56, 189, 248, 0.32)',
        border: '#c4b5fd', text: '#f5f3ff',
      };
    }
    if (peak >= 15 || (pctInfo && pctInfo.topPct <= 5.0)) {
      return {
        label: isIntl ? '🥇 MADNESS VETERAN' : '🥇 疯魔攻坚高手',
        bg0: 'rgba(217, 119, 6, 0.42)', bg1: 'rgba(180, 83, 9, 0.34)',
        border: '#fcd34d', text: '#fffbeb',
      };
    }
    if (peak >= 5) {
      return {
        label: isIntl ? '🏆 PUPPET KING SLAYER' : '🏆 木偶王终结者',
        bg0: 'rgba(16, 185, 129, 0.38)', bg1: 'rgba(6, 95, 70, 0.34)',
        border: '#6ee7b7', text: '#ecfdf5',
      };
    }
    if (st.fastestWin && st.fastestWin.duration <= 1320) {
      return {
        label: isIntl ? '⚡ CARNIVAL SPEEDRUNNER' : '⚡ 极限速通手',
        bg0: 'rgba(14, 165, 233, 0.38)', bg1: 'rgba(30, 64, 175, 0.34)',
        border: '#7dd3fc', text: '#f0f9ff',
      };
    }
    if (st.total >= 40) {
      return {
        label: isIntl ? '🎪 CARNIVAL REGULAR' : '🎪 狂欢常驻老兵',
        bg0: 'rgba(99, 102, 241, 0.36)', bg1: 'rgba(49, 46, 129, 0.34)',
        border: '#a5b4fc', text: '#eef2ff',
      };
    }
    return {
      label: isIntl ? '🎭 CARNIVAL CHALLENGER' : '🎭 暗黑狂欢冒险家',
      bg0: 'rgba(100, 116, 139, 0.36)', bg1: 'rgba(51, 65, 85, 0.34)',
      border: '#cbd5e1', text: '#f8fafc',
    };
  }

  function readLocalCodexCounts() {
    const readLen = (key) => {
      try {
        const raw = localStorage.getItem(key);
        const arr = raw ? JSON.parse(raw) : null;
        return Array.isArray(arr) ? arr.length : 0;
      } catch {
        return 0;
      }
    };
    const souvTotal = ((DC.entriesByCategory && DC.entriesByCategory.relic) || []).length || 184;
    const souv = Math.min(souvTotal, readLen('dc_tools_souv_collected_v1'));
    const ant = readLen('dc_tools_antiques_collected_v1');
    const heroes = readLen('dc_tools_heroes_pk_v1');
    return { souv, souvTotal, ant, heroes };
  }

  async function openPlayerShareCardModal() {
    if (!plState.accountId) return;
    const st = computePlayerStats();
    const prof = (plState.profile && plState.profile.profile) || null;
    const curLang = (DC.state && DC.state.lang) || 'zh';
    const isIntl = curLang !== 'zh';
    const tUi = (s) => (isIntl && window.DC_I18N && typeof window.DC_I18N.translateText === 'function')
      ? window.DC_I18N.translateText(s) : s;
    const defaultNamePrefix = { zh: '玩家', en: 'Player', ru: 'Игрок', es: 'Jugador', th: 'ผู้เล่น' }[curLang] || 'Player';
    const pName = prof ? (DC.cleanName(prof.personaname) || `${defaultNamePrefix} #${plState.accountId}`) : `${defaultNamePrefix} #${plState.accountId}`;
    const rawRankStr = plState.profile && plState.profile.rank_tier ? formatRankTier(plState.profile.rank_tier) : '';
    const rankStr = rawRankStr ? tUi(rawRankStr) : '';
    const top3 = (st.favHeroes || []).slice(0, 3);

    const d1Meta = (DC.meta && DC.meta.d1_counts) || {};
    const liveVerifiedNum = Math.max(140000, Number(d1Meta.verified_matches || 0));
    const liveVerifiedK = `${Math.floor(liveVerifiedNum / 1000).toLocaleString('en-US')},000+`;
    const liveMaxDiff = Math.max(100, Number(d1Meta.max_difficulty || (DC.meta && DC.meta.player_percentiles && DC.meta.player_percentiles.max_diff) || 108));

    const peakDiff = st.maxVerifiedDiff > 0 ? st.maxVerifiedDiff : st.maxAnyVerifiedDiff;
    const pctInfo = peakDiff > 0 ? evalDifficultyPercentile(peakDiff) : null;
    const autoTitle = computePlayerReportTitle(st, pctInfo, isIntl);
    const codex = readLocalCodexCounts();

    DC.toast(isIntl ? '🎨 Rendering HD Midway Report Card PNG…' : '🎨 正在生成高清迷乱奇境战绩海报…', 'info', 1800);

    if (!DC.sponsorsLoaded) {
      await DC.loadSponsors(false);
    }
    const sponsor = DC.getSponsor(plState.accountId);
    const spMeta = sponsor ? DC.getSponsorTierMeta(sponsor.tier) : null;
    const hasGoldFrame = Boolean(spMeta && spMeta.hasGoldFrame);

    const [qrImg, emblemImg, avatarImg, ...heroImgs] = await Promise.all([
      isIntl ? Promise.resolve(null) : loadCardImage('art/wechat_group_qr.jpg?v=444', false),
      loadCardImage('art/brand/emblem_act2.webp', false),
      prof && prof.avatarfull ? loadCardImage(prof.avatarfull, true) : Promise.resolve(null),
      ...top3.map((fh) => {
        const h = DC.heroBySlug[fh.slug];
        return loadCardImage(h ? (h.vert_icon || h.icon) : '', false);
      }),
    ]);

    const L_MAP = {
      zh: {
        kicker: 'DOTA 2 · 迷乱奇境 (MIDWAY OF MADNESS) 实证个人战绩海报',
        fid: `好友码 #${plState.accountId}`,
        peakWin: '🏆 官方 .dem 实证最高通关',
        peakAny: '🔥 官方 .dem 实证最高冲层',
        peakFallback: '🎮 迷乱奇境活跃冲层玩家',
        diffFmt: (d) => `难 ${d} ✓`,
        runsFmt: (n) => `${n} 场实战`,
        pushedFmt: (d) => `最高冲至 难 ${d}`,
        pctLine: (p) => `全服前 ${p.fmtTop}% · 超越 ${p.fmtBeat}% 玩家`,
        k1: '迷乱总场次', k1v: `${DC.fmtNum(st.total)} 场`, k1s: `${st.winCount} 胜 / ${st.losses} 负`,
        k2: '真实通关胜率', k2s: 'OpenDota + D1 实证融合',
        k3: '最快通关纪录', k3none: '暂无胜局',
        k4: 'D1 实证收录 / 最高治疗', k4s: (h) => h > 0 ? `单局最高治疗 ${DC.fmtCompact(h)}` : '官方 .dem 实况建档',
        kCodex: '纪念品全收集进度', kCodexSub: (c) => `已收录 ${c.souv} / ${c.souvTotal} 件 · 本地打卡`,
        top3Title: '⭐ 招牌迷乱冲层英雄（Top 3）',
        peakRunTitle: '🎬 代表性 .dem 实证战绩',
        wrFmt: (w) => `${w}% 胜率`,
        gwFmt: (g, w) => `${g} 局 · ${w} 胜`,
        qr1: '💬 加站长好友进群',
        commTitle: '群已满 · 加站长邀请进群', commSub: '高难开黑群/综合群均需好友邀请', kookLbl: '🎧 KOOK 43627612', discLbl: '🌐 Discord 永久服',
        foot1: '🎪 迷乱奇境 5 语全百科 & .dem 战绩站 · dota2midway.site',
        foot2: `${liveVerifiedK} 官方 .dem 实证定级 · 难1–难${liveMaxDiff}+ 全球榜 · 31英雄构筑 · 3合1成就截图查`,
        footR: `输入好友码 ${plState.accountId} 查完整战绩 →`,
        mTitle: '📸 我的迷乱奇境战绩海报',
        mSub: '默认 1080×1440 竖版海报（微信/QQ/小红书朋友圈直出），可一键切换 1200×630 横版名片或直接复制图片粘贴发群！',
        btnVert: '📱 竖版海报 (1080×1440)',
        btnLand: '🖼️ 横版名片 (1200×630)',
        mClose: '✕ 关闭', mGoldOn: '暗金流光专属名片框已点亮', mBadgeOn: '专属赞助徽章已点亮',
        mNote: '已自动附带称号、全服段位百分比、招牌 3 英雄与 dota2midway.site 专属查询入口',
        mSponsorBtn: '✨ 赞助解锁暗金框', mCopyImg: '📋 一键复制图片', mCopyUrl: '🔗 复制主页链接', mDownload: '⬇️ 下载高清 PNG',
        mCopied: (u) => `🔗 已复制战绩页链接：${u}`,
        mImgCopied: '📋 已复制高清战绩图到剪贴板！直接 Ctrl+V 粘贴发微信 / QQ / Discord',
        mImgCopyFail: '当前浏览器不支持直接复制图片，请点击「下载高清 PNG」或右键复制图片',
      },
      en: {
        kicker: 'DOTA 2 · MIDWAY OF MADNESS VERIFIED REPORT CARD',
        fid: `Friend ID #${plState.accountId}`,
        peakWin: '🏆 Official .dem Highest Clear',
        peakAny: '🔥 Official .dem Highest Push',
        peakFallback: '🎮 Active Midway Climber',
        diffFmt: (d) => `Diff ${d} ✓`,
        runsFmt: (n) => `${n} Matches`,
        pushedFmt: (d) => `Reached Diff ${d}`,
        pctLine: (p) => `Top ${p.fmtTop}% Globally · Beats ${p.fmtBeat}%`,
        k1: 'Total Midway Runs', k1v: `${DC.fmtNum(st.total)}`, k1s: `${st.winCount}W / ${st.losses}L`,
        k2: 'True Win Rate', k2s: 'OpenDota + D1 Verified',
        k3: 'Fastest Clear', k3none: 'No wins yet',
        k4: 'D1 Verified / Peak Heal', k4s: (h) => h > 0 ? `Peak Heal ${DC.fmtCompact(h)}` : 'Official .dem Indexed',
        kCodex: 'Souvenir Codex', kCodexSub: (c) => `${c.souv} / ${c.souvTotal} Collected`,
        top3Title: '⭐ Top 3 Signature Midway Heroes',
        peakRunTitle: '🎬 Signature Verified .dem Run',
        wrFmt: (w) => `${w}% WR`,
        gwFmt: (g, w) => `${g}G · ${w}W`,
        intlBadge: 'LIVE GLOBAL .DEM HUB',
        intlLine1: `${liveVerifiedK} Official .dem Replays`,
        intlLine2: `31-Hero Guides · Diff 1–${liveMaxDiff}+ Ranks`,
        intlLine3: 'Discord: discord.gg/HhKQ9VsnXX',
        foot1: '🎪 Midway of Madness 5-Language Wiki & Live .dem Hub · dota2midway.site',
        foot2: `${liveVerifiedK} Verified .dem Replays · Diff ${liveMaxDiff}+ Ranks · 31-Hero Guides · Achievement Scanner`,
        footR: `Lookup #${plState.accountId} →`,
        mTitle: '📸 Your Midway of Madness Report Card',
        mSub: 'Switch between 1080×1440 Vertical Poster (mobile/Discord) and 1200×630 Landscape Card, or copy PNG straight to clipboard!',
        btnVert: '📱 Vertical Poster (1080×1440)',
        btnLand: '🖼️ Landscape Card (1200×630)',
        mClose: '✕ Close', mGoldOn: 'Dark Gold Shimmer Frame Active', mBadgeOn: 'Supporter Badge Active',
        mNote: 'Includes auto-earned title, global percentile, top 3 heroes & dota2midway.site lookup.',
        mSponsorBtn: '☕ Unlock Gold Frame', mCopyImg: '📋 Copy PNG', mCopyUrl: '🔗 Copy Link', mDownload: '⬇️ Download PNG',
        mCopied: (u) => `🔗 Copied profile link: ${u}`,
        mImgCopied: '📋 Report card PNG copied! Press Ctrl+V to paste directly into Discord / Reddit / Chat.',
        mImgCopyFail: 'Browser blocked clipboard image write — use "Download PNG" or right-click → Copy Image.',
      },
      ru: {
        kicker: 'DOTA 2 · БАЛАГАН БЕЗУМИЯ · КАРТОЧКА ИГРОКА (.DEM)',
        fid: `ID друга #${plState.accountId}`,
        peakWin: '🏆 Макс. сложность (.dem)',
        peakAny: '🔥 Макс. попытка (.dem)',
        peakFallback: '🎮 Активный игрок Midway',
        diffFmt: (d) => `Сложн. ${d} ✓`,
        runsFmt: (n) => `${n} игр`,
        pushedFmt: (d) => `Дошёл до ${d}`,
        pctLine: (p) => `Топ ${p.fmtTop}% мира · Лучше ${p.fmtBeat}%`,
        k1: 'Всего матчей', k1v: `${DC.fmtNum(st.total)}`, k1s: `${st.winCount}П / ${st.losses}Пор`,
        k2: 'Винрейт', k2s: 'OpenDota + D1',
        k3: 'Спидран', k3none: 'Нет побед',
        k4: 'D1 / Макс. лечение', k4s: (h) => h > 0 ? `Макс. хил ${DC.fmtCompact(h)}` : 'Архив .dem',
        kCodex: 'Сувениры', kCodexSub: (c) => `Собрано ${c.souv} / ${c.souvTotal}`,
        top3Title: '⭐ Топ-3 коронных героя',
        peakRunTitle: '🎬 Лучший подтверждённый .dem матч',
        wrFmt: (w) => `${w}% WR`,
        gwFmt: (g, w) => `${g} игр · ${w}П`,
        intlBadge: 'ГЛОБАЛЬНЫЙ .DEM ХАБ',
        intlLine1: `${liveVerifiedK} проверенных .dem реплеев`,
        intlLine2: `Гайды 31 героя · Топ сложностей 1–${liveMaxDiff}+`,
        intlLine3: 'Discord: discord.gg/HhKQ9VsnXX',
        foot1: '🎪 Балаган безумия · База знаний и реплеи .dem · dota2midway.site',
        foot2: `${liveVerifiedK} реплеев .dem · Топ-${liveMaxDiff}+ · Билды героев · Сканер достижений`,
        footR: `Профиль #${plState.accountId} →`,
        mTitle: '📸 Карточка игрока — Балаган безумия',
        mSub: 'Вертикальный постер (1080×1440) или горизонтальная карточка (1200×630) — копируйте PNG в один клик!',
        btnVert: '📱 Постер (1080×1440)',
        btnLand: '🖼️ Карточка (1200×630)',
        mClose: '✕ Закрыть', mGoldOn: 'Золотая рамка активирована', mBadgeOn: 'Значок спонсора активен',
        mNote: 'Титул, глобальный перцентиль, топ-3 героев и ссылка dota2midway.site.',
        mSponsorBtn: '☕ Золотая рамка', mCopyImg: '📋 Копировать PNG', mCopyUrl: '🔗 Ссылка', mDownload: '⬇️ Скачать PNG',
        mCopied: (u) => `🔗 Ссылка скопирована: ${u}`,
        mImgCopied: '📋 PNG скопирован в буфер! Вставьте через Ctrl+V в Telegram или Discord.',
        mImgCopyFail: 'Браузер не разрешил копирование изображения — используйте «Скачать PNG».',
      },
      es: {
        kicker: 'DOTA 2 · MIDWAY OF MADNESS TARJETA DE JUGADOR',
        fid: `ID Amigo #${plState.accountId}`,
        peakWin: '🏆 Mayor Dif. Superada (.dem)',
        peakAny: '🔥 Mayor Intento (.dem)',
        peakFallback: '🎮 Jugador Activo de Midway',
        diffFmt: (d) => `Dif. ${d} ✓`,
        runsFmt: (n) => `${n} Partidas`,
        pushedFmt: (d) => `Llegó a Dif. ${d}`,
        pctLine: (p) => `Top ${p.fmtTop}% Global · Supera al ${p.fmtBeat}%`,
        k1: 'Partidas Totales', k1v: `${DC.fmtNum(st.total)}`, k1s: `${st.winCount}V / ${st.losses}D`,
        k2: 'Tasa de Victoria', k2s: 'OpenDota + D1',
        k3: 'Victoria Más Rápida', k3none: 'Sin victorias',
        k4: 'D1 / Curación Máx.', k4s: (h) => h > 0 ? `Cura máx. ${DC.fmtCompact(h)}` : 'Verificado .dem',
        kCodex: 'Recuerdos', kCodexSub: (c) => `${c.souv} / ${c.souvTotal} obtenidos`,
        top3Title: '⭐ Top 3 Héroes Principales',
        peakRunTitle: '🎬 Mejor Partida Verificada (.dem)',
        wrFmt: (w) => `${w}% Vic.`,
        gwFmt: (g, w) => `${g}P · ${w}V`,
        intlBadge: 'HUB GLOBAL .DEM',
        intlLine1: `${liveVerifiedK} Replays .dem Oficiales`,
        intlLine2: `Guías de 31 Héroes · Ranking Dif. 1–${liveMaxDiff}+`,
        intlLine3: 'Discord: discord.gg/HhKQ9VsnXX',
        foot1: '🎪 Midway of Madness · Wiki 5 Idiomas y Replays .dem · dota2midway.site',
        foot2: `${liveVerifiedK} Replays .dem · Ranking Dif. ${liveMaxDiff}+ · Guías de héroes`,
        footR: `Ver perfil #${plState.accountId} →`,
        mTitle: '📸 Tu Tarjeta de Midway of Madness',
        mSub: 'Elige Póster Vertical (1080×1440) o Tarjeta Horizontal (1200×630) y copia o descarga el PNG HD.',
        btnVert: '📱 Póster (1080×1440)',
        btnLand: '🖼️ Tarjeta (1200×630)',
        mClose: '✕ Cerrar', mGoldOn: 'Marco Dorado Activado', mBadgeOn: 'Insignia de Apoyo Activa',
        mNote: 'Incluye título, percentil global, top 3 héroes y enlace dota2midway.site.',
        mSponsorBtn: '☕ Marco Dorado', mCopyImg: '📋 Copiar PNG', mCopyUrl: '🔗 Copiar Enlace', mDownload: '⬇️ Descargar PNG',
        mCopied: (u) => `🔗 Enlace copiado: ${u}`,
        mImgCopied: '📋 ¡PNG copiado al portapapeles! Pega directo con Ctrl+V en Discord.',
        mImgCopyFail: 'Tu navegador bloqueó copiar imagen — usa "Descargar PNG".',
      },
      th: {
        kicker: 'DOTA 2 · MIDWAY OF MADNESS การ์ดโปรไฟล์ผู้เล่น',
        fid: `Friend ID #${plState.accountId}`,
        peakWin: '🏆 ระดับสูงสุดที่ผ่าน (.dem)',
        peakAny: '🔥 ระดับสูงสุดที่ไปถึง (.dem)',
        peakFallback: '🎮 ผู้เล่น Midway of Madness',
        diffFmt: (d) => `ระดับ ${d} ✓`,
        runsFmt: (n) => `${n} เกม`,
        pushedFmt: (d) => `ถึง ระดับ ${d}`,
        pctLine: (p) => `ท็อป ${p.fmtTop}% ของโลก · เหนือกว่า ${p.fmtBeat}%`,
        k1: 'จำนวนเกมทั้งหมด', k1v: `${DC.fmtNum(st.total)}`, k1s: `${st.winCount} ชนะ / ${st.losses} แพ้`,
        k2: 'อัตราชนะจริง', k2s: 'OpenDota + D1',
        k3: 'จบเร็วที่สุด', k3none: 'ยังไม่ชนะ',
        k4: 'D1 / ฮีลสูงสุด', k4s: (h) => h > 0 ? `ฮีลสูงสุด ${DC.fmtCompact(h)}` : 'ยืนยันจาก .dem',
        kCodex: 'ของที่ระลึก', kCodexSub: (c) => `สะสมแล้ว ${c.souv} / ${c.souvTotal}`,
        top3Title: '⭐ 3 ฮีโร่ตัวเก่งประจำตัว',
        peakRunTitle: '🎬 แมตช์ยืนยัน .dem สูงสุด',
        wrFmt: (w) => `ชนะ ${w}%`,
        gwFmt: (g, w) => `${g} เกม · ชนะ ${w}`,
        intlBadge: 'ศูนย์รวมรีเพลย์ .DEM ทั่วโลก',
        intlLine1: `รีเพลย์ .dem ทางการกว่า ${liveVerifiedK} เกม`,
        intlLine2: `ไกด์ 31 ฮีโร่ · อันดับระดับ 1–${liveMaxDiff}+`,
        intlLine3: 'Discord: discord.gg/HhKQ9VsnXX',
        foot1: '🎪 Midway of Madness · วิกิ 5 ภาษาและรีเพลย์ .dem · dota2midway.site',
        foot2: `ยืนยันระดับจาก .dem ${liveVerifiedK} เกม · ระดับ ${liveMaxDiff}+ · ไกด์ฮีโร่`,
        footR: `ดูโปรไฟล์ #${plState.accountId} →`,
        mTitle: '📸 การ์ดสถิติ Midway of Madness',
        mSub: 'เลือกโปสเตอร์แนวตั้ง (1080×1440) หรือการ์ดแนวนอน (1200×630) แล้วคัดลอก/ดาวน์โหลด PNG ได้ทันที!',
        btnVert: '📱 แนวตั้ง (1080×1440)',
        btnLand: '🖼️ แนวนอน (1200×630)',
        mClose: '✕ ปิด', mGoldOn: 'ปลดล็อกกรอบทองเรียบร้อย', mBadgeOn: 'เปิดใช้ตราผู้สนับสนุนแล้ว',
        mNote: 'แสดงฉายา, อันดับเปอร์เซ็นต์ทั่วโลก, 3 ฮีโร่หลัก และลิงก์ dota2midway.site',
        mSponsorBtn: '☕ กรอบทอง', mCopyImg: '📋 คัดลอกรูป PNG', mCopyUrl: '🔗 คัดลอกลิงก์', mDownload: '⬇️ ดาวน์โหลด PNG',
        mCopied: (u) => `🔗 คัดลอกลิงก์แล้ว: ${u}`,
        mImgCopied: '📋 คัดลอกรูป PNG แล้ว! กด Ctrl+V วางใน Discord / แชทได้เลย',
        mImgCopyFail: 'เบราว์เซอร์ไม่รองรับการคัดลอกรูปภาพ — กรุณากด «ดาวน์โหลด PNG»',
      },
    };
    const T = L_MAP[curLang] || L_MAP.en;
    const heroDispName = (slug) => {
      const h = DC.heroBySlug[slug];
      if (!h) return String(slug || '');
      if (isIntl) return String(h.en || h.cn || slug);
      return String(h.cn || h.en || slug);
    };

    const drawBackdropAndFrame = (ctx, W, H) => {
      const bgGrad = ctx.createLinearGradient(0, 0, W, H);
      if (hasGoldFrame) {
        bgGrad.addColorStop(0, '#180d26');
        bgGrad.addColorStop(0.5, '#241435');
        bgGrad.addColorStop(1, '#100818');
      } else {
        bgGrad.addColorStop(0, '#130b22');
        bgGrad.addColorStop(0.5, '#1d1130');
        bgGrad.addColorStop(1, '#0c0716');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      const glow1 = ctx.createRadialGradient(W * 0.25, H * 0.14, 10, W * 0.25, H * 0.14, hasGoldFrame ? 580 : 460);
      glow1.addColorStop(0, hasGoldFrame ? 'rgba(251, 191, 36, 0.30)' : 'rgba(229, 193, 107, 0.22)');
      glow1.addColorStop(1, 'rgba(229, 193, 107, 0)');
      ctx.fillStyle = glow1;
      ctx.fillRect(0, 0, W, H);

      const glow2 = ctx.createRadialGradient(W * 0.82, H * 0.80, 10, W * 0.82, H * 0.80, hasGoldFrame ? 480 : 420);
      glow2.addColorStop(0, hasGoldFrame ? 'rgba(245, 158, 11, 0.22)' : 'rgba(16, 185, 129, 0.16)');
      glow2.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = glow2;
      ctx.fillRect(0, 0, W, H);

      if (hasGoldFrame) {
        const sheen = ctx.createLinearGradient(0, 0, W, H);
        sheen.addColorStop(0, 'rgba(254, 243, 199, 0.06)');
        sheen.addColorStop(0.35, 'rgba(254, 243, 199, 0)');
        sheen.addColorStop(0.52, 'rgba(253, 230, 138, 0.09)');
        sheen.addColorStop(0.68, 'rgba(254, 243, 199, 0)');
        sheen.addColorStop(1, 'rgba(217, 119, 6, 0.08)');
        ctx.fillStyle = sheen;
        ctx.fillRect(0, 0, W, H);
      }

      for (let sx = 0; sx < W; sx += 40) {
        ctx.fillStyle = hasGoldFrame
          ? ((sx / 40) % 2 === 0 ? 'rgba(245, 158, 11, 0.88)' : 'rgba(185, 28, 60, 0.82)')
          : ((sx / 40) % 2 === 0 ? 'rgba(185, 28, 60, 0.72)' : 'rgba(229, 193, 107, 0.65)');
        ctx.fillRect(sx, 0, 40, 7);
      }

      if (hasGoldFrame) {
        ctx.save();
        const frameGrad = ctx.createLinearGradient(20, 22, W - 20, H - 22);
        frameGrad.addColorStop(0, '#fffbeb');
        frameGrad.addColorStop(0.22, '#f59e0b');
        frameGrad.addColorStop(0.5, '#fde68a');
        frameGrad.addColorStop(0.78, '#b45309');
        frameGrad.addColorStop(1, '#fef3c7');
        ctx.shadowColor = 'rgba(251, 191, 36, 0.45)';
        ctx.shadowBlur = 18;
        drawRoundRect(ctx, 18, 22, W - 36, H - 44, 22);
        ctx.strokeStyle = frameGrad;
        ctx.lineWidth = 3.5;
        ctx.stroke();
        ctx.restore();

        drawRoundRect(ctx, 28, 32, W - 56, H - 64, 15);
        ctx.strokeStyle = 'rgba(253, 230, 138, 0.34)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        const drawDiamond = (cx, cy, r) => {
          ctx.save();
          ctx.fillStyle = '#fde68a';
          ctx.beginPath();
          ctx.moveTo(cx, cy - r);
          ctx.lineTo(cx + r, cy);
          ctx.lineTo(cx, cy + r);
          ctx.lineTo(cx - r, cy);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        };
        drawDiamond(38, 42, 6);
        drawDiamond(W - 38, 42, 6);
        drawDiamond(38, H - 42, 6);
        drawDiamond(W - 38, H - 42, 6);
      } else {
        drawRoundRect(ctx, 20, 22, W - 40, H - 44, 20);
        ctx.strokeStyle = 'rgba(229, 193, 107, 0.45)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    };

    const drawPill = (ctx, x, y, text, opts = {}) => {
      const font = opts.font || '800 16px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      const padX = opts.padX || 16;
      const h = opts.h || 34;
      const maxW = opts.maxW || 420;
      ctx.save();
      ctx.font = font;
      const w = Math.min(maxW, ctx.measureText(text).width + padX * 2);
      const grad = ctx.createLinearGradient(x, y, x + w, y + h);
      grad.addColorStop(0, opts.bg0 || 'rgba(229, 193, 107, 0.32)');
      grad.addColorStop(1, opts.bg1 || 'rgba(180, 120, 28, 0.24)');
      drawRoundRect(ctx, x, y, w, h, h / 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = opts.border || '#fde68a';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = opts.text || '#fffbeb';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, x + padX, y + h / 2 + 1, w - padX * 2);
      ctx.restore();
      return w;
    };

    const clipName = (ctx, raw, maxW) => {
      const chars = Array.from(String(raw || ''));
      let out = chars.join('');
      if (ctx.measureText(out).width > maxW) {
        let cut = chars.length;
        while (cut > 1 && ctx.measureText(chars.slice(0, cut).join('') + '…').width > maxW) cut -= 1;
        out = chars.slice(0, cut).join('') + '…';
      }
      return out;
    };

    const getSponsorBadgeText = () => {
      if (!sponsor || !spMeta) return '';
      const custom = String(sponsor.custom_title || '').trim();
      const tFn = (s) => (window.DC_I18N && DC.state && DC.state.lang && DC.state.lang !== 'zh') ? window.DC_I18N.translateText(s) : s;
      if (sponsor.tier === 'founder' && custom) return `${spMeta.icon} ${tFn('站长')} · ${tFn(custom)}`;
      if (sponsor.tier === 'patron' && custom) return `${spMeta.icon} ${tFn(spMeta.label)} · ${tFn(custom)}`;
      return `${spMeta.icon} ${tFn(spMeta.label)}`;
    };

    const wrCardVal = st.winRateIncomplete ? '—' : (st.total ? `${st.wr.toFixed(1)}%` : '—');
    const wrCardSub = st.winRateIncomplete
      ? (curLang === 'zh' ? `D1 仅含 ${st.winCount} 胜（未含败局）` : `${st.winCount} D1 wins (losses hidden)`)
      : T.k2s;
    const peakLabel = st.maxVerifiedDiff > 0 ? T.peakWin : (st.maxAnyVerifiedDiff > 0 ? T.peakAny : T.peakFallback);
    const hasPushedSub = st.maxAnyVerifiedDiff > st.maxVerifiedDiff && st.maxVerifiedDiff > 0;
    const peakMainText = peakDiff > 0 ? T.diffFmt(peakDiff) : T.runsFmt(st.total);

    // Build Peak Verified Match Highlight summary
    const sigRun = st.maxDiffRun || st.fastestWin;
    let sigRunText = '';
    if (sigRun) {
      const mid = sigRun.match_id || sigRun.matchId || '';
      const dur = Number(sigRun.duration || sigRun.duration_sec || 0);
      const diffN = Number(sigRun.difficulty || 0);
      const rSlug = sigRun.slug || '';
      const parts = [];
      if (diffN > 0) parts.push(isIntl ? `Diff ${diffN} ✓` : `难 ${diffN} ✓`);
      if (dur > 0) parts.push(DC.fmtTime(dur));
      if (rSlug && DC.heroBySlug[rSlug]) parts.push(heroDispName(rSlug));
      const bDmg = Number(sigRun.totalBossDmg || sigRun.rawBossDmg || 0);
      if (bDmg > 0) parts.push(isIntl ? `Boss ${DC.fmtCompact(bDmg)}` : `真Boss伤 ${DC.fmtCompact(bDmg)}`);
      if (mid) parts.push(`#${mid}`);
      sigRunText = parts.join('  ·  ');
    }

    // ---- RENDERER A: 1080×1440 VERTICAL REPORT CARD POSTER (DEFAULT!) ----
    function renderVerticalCanvas() {
      const W = 1080;
      const H = 1440;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      drawBackdropAndFrame(ctx, W, H);

      // 1. Top Kicker
      ctx.fillStyle = '#e5c16b';
      ctx.font = '700 15px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      ctx.fillText(T.kicker, 56, 72, 740);
      ctx.fillStyle = 'rgba(255,255,255,0.52)';
      ctx.font = '700 15px ui-monospace, SFMono-Regular, monospace';
      ctx.textAlign = 'right';
      ctx.fillText('dota2midway.site', W - 56, 72);
      ctx.textAlign = 'left';

      // 2. Avatar + Name + Auto-Earned Prestige Title + Sponsor Pill
      const avX = 56, avY = 104, avSize = 132;
      ctx.save();
      drawRoundRect(ctx, avX, avY, avSize, avSize, 22);
      ctx.clip();
      const useAvatar = avatarImg || emblemImg;
      if (useAvatar) ctx.drawImage(useAvatar, avX, avY, avSize, avSize);
      else { ctx.fillStyle = '#25173c'; ctx.fillRect(avX, avY, avSize, avSize); }
      ctx.restore();
      ctx.save();
      if (hasGoldFrame) { ctx.shadowColor = 'rgba(251, 191, 36, 0.72)'; ctx.shadowBlur = 18; }
      drawRoundRect(ctx, avX, avY, avSize, avSize, 22);
      ctx.strokeStyle = hasGoldFrame ? '#fde68a' : '#f3d98b';
      ctx.lineWidth = hasGoldFrame ? 3.8 : 2.8;
      ctx.stroke();
      ctx.restore();

      const infoX = 216;
      const maxNameW = W - infoX - 56;
      ctx.fillStyle = '#fff8e1';
      ctx.font = '900 44px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      ctx.fillText(clipName(ctx, pName, maxNameW), infoX, 152, maxNameW);

      ctx.fillStyle = '#b9accf';
      ctx.font = '600 20px ui-monospace, SFMono-Regular, "PingFang SC", sans-serif';
      ctx.fillText(`${T.fid}${rankStr ? `  ·  ${rankStr}` : ''}`, infoX, 188, maxNameW);

      // Prestige Title Pill + Sponsor Badge Pill side-by-side
      let pillX = infoX;
      const pillY = 204;
      const titleW = drawPill(ctx, pillX, pillY, autoTitle.label, {
        font: '800 16px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif',
        h: 34, padX: 15, maxW: 410,
        bg0: autoTitle.bg0, bg1: autoTitle.bg1, border: autoTitle.border, text: autoTitle.text,
      });
      pillX += titleW + 10;
      const spTxt = getSponsorBadgeText();
      if (spTxt && pillX + 120 < W - 56) {
        drawPill(ctx, pillX, pillY, spTxt, {
          font: '800 15px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif',
          h: 34, padX: 14, maxW: W - 56 - pillX,
          bg0: sponsor.tier === 'founder' ? 'rgba(217, 119, 6, 0.52)' : 'rgba(229, 193, 107, 0.36)',
          bg1: sponsor.tier === 'founder' ? 'rgba(185, 28, 60, 0.48)' : 'rgba(180, 120, 28, 0.28)',
          border: (spMeta && spMeta.accent) || '#fde68a',
          text: sponsor.tier === 'supporter' ? '#a7f3d0' : '#fffbeb',
        });
      }

      // 3. CENTERPIECE TROPHY STAGE (y: 274..506)
      const stX = 56, stY = 274, stW = W - 112, stH = 228;
      const stGrad = ctx.createLinearGradient(stX, stY, stX + stW, stY + stH);
      stGrad.addColorStop(0, 'rgba(229, 193, 107, 0.22)');
      stGrad.addColorStop(0.55, 'rgba(42, 24, 68, 0.78)');
      stGrad.addColorStop(1, 'rgba(185, 28, 60, 0.20)');
      drawRoundRect(ctx, stX, stY, stW, stH, 22);
      ctx.fillStyle = stGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(243, 217, 139, 0.72)';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Subtle inner radial spotlight behind the giant Diff number
      ctx.save();
      const spot = ctx.createRadialGradient(W / 2, stY + 110, 10, W / 2, stY + 110, 320);
      spot.addColorStop(0, 'rgba(253, 224, 71, 0.20)');
      spot.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = spot;
      drawRoundRect(ctx, stX + 2, stY + 2, stW - 4, stH - 4, 20);
      ctx.fill();
      ctx.restore();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#f3d98b';
      ctx.font = '800 18px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      ctx.fillText(peakLabel, W / 2, stY + 42);

      ctx.save();
      ctx.shadowColor = 'rgba(251, 191, 36, 0.55)';
      ctx.shadowBlur = 24;
      const numGrad = ctx.createLinearGradient(0, stY + 60, 0, stY + 158);
      numGrad.addColorStop(0, '#fffef5');
      numGrad.addColorStop(0.55, '#fde68a');
      numGrad.addColorStop(1, '#f59e0b');
      ctx.fillStyle = numGrad;
      ctx.font = '900 88px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      ctx.fillText(peakMainText, W / 2, stY + 144, stW - 60);
      ctx.restore();

      const subBadges = [];
      if (pctInfo) subBadges.push(`🌟 ${T.pctLine(pctInfo)}`);
      if (hasPushedSub) subBadges.push(`🔥 ${T.pushedFmt(st.maxAnyVerifiedDiff)}`);
      if (codex.souv > 0) subBadges.push(isIntl ? `🏺 Codex ${codex.souv}/${codex.souvTotal}` : `🏺 纪念品 ${codex.souv}/${codex.souvTotal}`);
      const subStr = subBadges.join('   ·   ') || (isIntl ? `Verified across ${liveVerifiedK} Official .dem Replays` : `基于全站 ${liveVerifiedK} 场官方 .dem 录像实证建档`);
      ctx.fillStyle = pctInfo ? '#a7f3d0' : '#d8ccf0';
      ctx.font = '700 20px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      ctx.fillText(subStr, W / 2, stY + 196, stW - 56);
      ctx.textAlign = 'left';

      // 4. 2×2 Glass KPI Grid (y: 528..792)
      const kpi4 = codex.souv > 0
        ? { label: T.kCodex, val: `${((codex.souv / codex.souvTotal) * 100).toFixed(1)}%`, sub: T.kCodexSub(codex), col: '#fde68a' }
        : { label: T.k4, val: st.d1Count > 0 ? `${st.d1Count} ✓` : (st.maxHeal > 0 ? DC.fmtCompact(st.maxHeal) : '—'), sub: T.k4s(st.maxHeal), col: '#34d399' };
      const kpis = [
        { label: T.k1, val: T.k1v, sub: T.k1s, col: '#f3d98b' },
        { label: T.k2, val: wrCardVal, sub: wrCardSub, col: !st.winRateIncomplete && st.wr >= 55 ? '#34d399' : '#f3d98b' },
        { label: T.k3, val: st.fastestWin ? DC.fmtTime(st.fastestWin.duration) : '—', sub: st.fastestWin && DC.heroBySlug[st.fastestWin.slug] ? heroDispName(st.fastestWin.slug) : T.k3none, col: '#7dd3fc' },
        kpi4,
      ];
      const kGap = 18;
      const kW = (W - 112 - kGap) / 2;
      const kH = 122;
      kpis.forEach((k, idx) => {
        const colIdx = idx % 2;
        const rowIdx = Math.floor(idx / 2);
        const kx = 56 + colIdx * (kW + kGap);
        const ky = 528 + rowIdx * (kH + kGap);
        drawRoundRect(ctx, kx, ky, kW, kH, 16);
        ctx.fillStyle = 'rgba(11, 7, 20, 0.82)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(229, 193, 107, 0.26)';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        ctx.fillStyle = '#a395ba';
        ctx.font = '700 16px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.fillText(k.label, kx + 22, ky + 34, kW - 44);

        ctx.fillStyle = k.col;
        ctx.font = '900 40px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.fillText(k.val, kx + 22, ky + 82, kW - 44);

        ctx.fillStyle = '#9789b3';
        ctx.font = '600 15px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.fillText(k.sub, kx + 22, ky + 108, kW - 44);
      });

      // 5. Top 3 Signature Heroes Showcase (y: 814..1046)
      ctx.fillStyle = '#e5c16b';
      ctx.font = '800 19px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      ctx.fillText(T.top3Title, 56, 834);

      const hCardY = 852;
      const hGap = 16;
      const hCardW = (W - 112 - hGap * 2) / 3;
      const hCardH = 192;
      top3.forEach((fh, idx) => {
        const hx = 56 + idx * (hCardW + hGap);
        drawRoundRect(ctx, hx, hCardY, hCardW, hCardH, 16);
        ctx.fillStyle = 'rgba(18, 12, 32, 0.90)';
        ctx.fill();
        ctx.strokeStyle = idx === 0 ? 'rgba(250, 204, 21, 0.52)' : 'rgba(229, 193, 107, 0.28)';
        ctx.lineWidth = idx === 0 ? 1.8 : 1.3;
        ctx.stroke();

        const himg = heroImgs[idx];
        const imgW = 104, imgH = 164;
        if (himg) {
          ctx.save();
          drawRoundRect(ctx, hx + 14, hCardY + 14, imgW, imgH, 11);
          ctx.clip();
          ctx.drawImage(himg, hx + 14, hCardY + 14, imgW, imgH);
          ctx.restore();
        }
        const tx = hx + 132;
        const maxTw = hCardW - 144;
        const hwr = fh.games > 0 ? ((fh.wins / fh.games) * 100).toFixed(0) : '0';
        const hName = heroDispName(fh.slug);

        ctx.fillStyle = idx === 0 ? '#fde68a' : '#94a3b8';
        ctx.font = '800 13px ui-monospace, SFMono-Regular, monospace';
        ctx.fillText(`#${idx + 1} SIGNATURE`, tx, hCardY + 34, maxTw);

        ctx.fillStyle = '#fff8e1';
        ctx.font = hName.length > 9
          ? '800 20px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif'
          : '800 24px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.fillText(hName, tx, hCardY + 70, maxTw);

        ctx.fillStyle = st.winRateIncomplete ? '#f3d98b' : (Number(hwr) >= 60 ? '#34d399' : '#f3d98b');
        ctx.font = '900 28px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.fillText(st.winRateIncomplete ? (curLang === 'zh' ? `${fh.wins} 胜` : `${fh.wins}W`) : T.wrFmt(hwr), tx, hCardY + 114, maxTw);

        ctx.fillStyle = '#b9accf';
        ctx.font = '600 15px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.fillText(st.winRateIncomplete ? (curLang === 'zh' ? '仅含 D1 胜局' : 'D1 wins only') : T.gwFmt(fh.games, fh.wins), tx, hCardY + 146, maxTw);

        if (fh.fastest) {
          ctx.fillStyle = '#7dd3fc';
          ctx.font = '700 14px ui-monospace, SFMono-Regular, monospace';
          ctx.fillText(`⚡ ${DC.fmtTime(fh.fastest)}`, tx, hCardY + 172, maxTw);
        }
      });

      // 6. Signature Verified Match Highlight Strip (y: 1068..1152)
      const runY = 1068, runH = 82;
      drawRoundRect(ctx, 56, runY, W - 112, runH, 14);
      ctx.fillStyle = 'rgba(14, 10, 26, 0.84)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.34)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.fillStyle = '#7dd3fc';
      ctx.font = '800 14px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      ctx.fillText(T.peakRunTitle, 78, runY + 30);

      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 20px ui-monospace, SFMono-Regular, "PingFang SC", monospace';
      ctx.fillText(sigRunText || (isIntl ? 'Play & push your verified .dem run on dota2midway.site' : '在 dota2midway.site 粘贴录像号 20 秒官方 .dem 实证上榜'), 78, runY + 62, W - 156);

      // 7. Bottom Viral Conversion Footer Card (y: 1176..1384)
      const ftX = 56, ftY = 1176, ftW = W - 112, ftH = 204;
      drawRoundRect(ctx, ftX, ftY, ftW, ftH, 18);
      if (isIntl) {
        const iGrad = ctx.createLinearGradient(ftX, ftY, ftX + ftW, ftY + ftH);
        iGrad.addColorStop(0, 'rgba(14, 165, 233, 0.16)');
        iGrad.addColorStop(1, 'rgba(229, 193, 107, 0.14)');
        ctx.fillStyle = iGrad;
        ctx.fill();
        ctx.strokeStyle = 'rgba(243, 217, 139, 0.56)';
        ctx.lineWidth = 1.8;
        ctx.stroke();

        const emSize = 126;
        if (emblemImg) {
          ctx.save();
          drawRoundRect(ctx, ftX + 28, ftY + 39, emSize, emSize, 20);
          ctx.clip();
          ctx.drawImage(emblemImg, ftX + 28, ftY + 39, emSize, emSize);
          ctx.restore();
          drawRoundRect(ctx, ftX + 28, ftY + 39, emSize, emSize, 20);
          ctx.strokeStyle = 'rgba(243, 217, 139, 0.72)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        const txX = ftX + 180;
        const maxTxW = ftW - 208;
        ctx.fillStyle = '#7dd3fc';
        ctx.font = '800 15px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText(T.intlBadge || 'LIVE GLOBAL .DEM HUB', txX, ftY + 42, maxTxW);

        ctx.fillStyle = '#fde68a';
        ctx.font = '900 38px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillText('dota2midway.site', txX, ftY + 90, maxTxW);

        ctx.fillStyle = '#e2e8f0';
        ctx.font = '700 18px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText(`${T.intlLine1}  ·  ${T.intlLine2}`, txX, ftY + 128, maxTxW);

        ctx.fillStyle = '#6ee7b7';
        ctx.font = '700 17px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillText(`${T.intlLine3}   ·   ${T.footR}`, txX, ftY + 166, maxTxW);
      } else {
        const cGrad = ctx.createLinearGradient(ftX, ftY, ftX + ftW, ftY + ftH);
        cGrad.addColorStop(0, 'rgba(16, 185, 129, 0.14)');
        cGrad.addColorStop(1, 'rgba(229, 193, 107, 0.10)');
        ctx.fillStyle = cGrad;
        ctx.fill();
        ctx.strokeStyle = 'rgba(229, 193, 107, 0.52)';
        ctx.lineWidth = 1.8;
        ctx.stroke();

        const qrBox = 152;
        const qrX = ftX + 24;
        const qrY = ftY + 16;
        if (qrImg) {
          drawRoundRect(ctx, qrX, qrY, qrBox, qrBox, 14);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
          ctx.strokeStyle = 'rgba(52, 211, 153, 0.9)';
          ctx.lineWidth = 2.2;
          ctx.stroke();
          ctx.drawImage(qrImg, qrX + 6, qrY + 6, qrBox - 12, qrBox - 12);
        }
        ctx.textAlign = 'center';
        ctx.fillStyle = '#6ee7b7';
        ctx.font = '800 14px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.fillText(T.qr1, qrX + qrBox / 2, qrY + qrBox + 22);
        ctx.textAlign = 'left';

        const cx = ftX + 206;
        const maxCw = ftW - 232;
        ctx.fillStyle = '#fde68a';
        ctx.font = '900 32px ui-monospace, SFMono-Regular, "PingFang SC", monospace';
        ctx.fillText('dota2midway.site', cx, ftY + 52, maxCw);

        ctx.fillStyle = '#ffffff';
        ctx.font = '800 20px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.fillText(`${T.commTitle}  ·  ${T.kookLbl}`, cx, ftY + 94, maxCw);

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '600 16px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.fillText(T.foot2, cx, ftY + 132, maxCw);

        ctx.fillStyle = '#6ee7b7';
        ctx.font = '800 18px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.fillText(T.footR, cx, ftY + 170, maxCw);
      }

      return canvas;
    }

    // ---- RENDERER B: 1200×630 CLASSIC LANDSCAPE CARD ----
    function renderLandscapeCanvas() {
      const W = 1200;
      const H = 630;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      drawBackdropAndFrame(ctx, W, H);

      // 2. Top Brand Kicker
      ctx.fillStyle = '#e5c16b';
      ctx.font = '700 14px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      ctx.fillText(T.kicker, 52, 62);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.font = '600 13px ui-monospace, SFMono-Regular, monospace';
      ctx.textAlign = 'right';
      ctx.fillText('dota2midway.site', W - 52, 62);
      ctx.textAlign = 'left';

      // 3. Player Avatar + Name + Auto Title + Sponsor Pill
      const avX = 52, avY = 86, avSize = 96;
      ctx.save();
      drawRoundRect(ctx, avX, avY, avSize, avSize, 16);
      ctx.clip();
      const useAvatar = avatarImg || emblemImg;
      if (useAvatar) ctx.drawImage(useAvatar, avX, avY, avSize, avSize);
      else { ctx.fillStyle = '#25173c'; ctx.fillRect(avX, avY, avSize, avSize); }
      ctx.restore();
      ctx.save();
      if (hasGoldFrame) { ctx.shadowColor = 'rgba(251, 191, 36, 0.65)'; ctx.shadowBlur = 14; }
      drawRoundRect(ctx, avX, avY, avSize, avSize, 16);
      ctx.strokeStyle = hasGoldFrame ? '#fde68a' : '#f3d98b';
      ctx.lineWidth = hasGoldFrame ? 3.2 : 2.5;
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#fff8e1';
      ctx.font = '800 34px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      const maxNameW = 600;
      const pNameText = clipName(ctx, pName, maxNameW);
      ctx.fillText(pNameText, 168, 124, maxNameW);
      const nameW = Math.min(maxNameW, ctx.measureText(pNameText).width);

      // Auto-earned title pill + optional sponsor pill
      let px = 168;
      const py = 136;
      const tw = drawPill(ctx, px, py, autoTitle.label, {
        font: '800 13px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif',
        h: 26, padX: 11, maxW: 300,
        bg0: autoTitle.bg0, bg1: autoTitle.bg1, border: autoTitle.border, text: autoTitle.text,
      });
      px += tw + 8;
      const spTxt = getSponsorBadgeText();
      const maxRight = W - 52 - 340 - 16;
      if (spTxt && px + 100 < maxRight) {
        drawPill(ctx, px, py, spTxt, {
          font: '800 12.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif',
          h: 26, padX: 10, maxW: maxRight - px,
          bg0: sponsor.tier === 'founder' ? 'rgba(217, 119, 6, 0.52)' : 'rgba(229, 193, 107, 0.36)',
          bg1: sponsor.tier === 'founder' ? 'rgba(185, 28, 60, 0.48)' : 'rgba(180, 120, 28, 0.28)',
          border: (spMeta && spMeta.accent) || '#fde68a',
          text: sponsor.tier === 'supporter' ? '#a7f3d0' : '#fffbeb',
        });
      } else if (spTxt && 168 + nameW + 14 + 120 < maxRight) {
        drawPill(ctx, 168 + nameW + 14, 98, spTxt, {
          font: '800 13px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif',
          h: 26, padX: 10, maxW: maxRight - (168 + nameW + 14),
          border: (spMeta && spMeta.accent) || '#fde68a',
          text: '#fffbeb',
        });
      }

      ctx.fillStyle = '#b9accf';
      ctx.font = '600 15.5px ui-monospace, SFMono-Regular, "PingFang SC", sans-serif';
      ctx.fillText(`${T.fid}${rankStr ? `  ·  ${rankStr}` : ''}`, 168, 184, maxRight - 168);

      // Big Trophy Badge on top right
      const badgeW = 340, badgeH = 104, badgeX = W - 52 - badgeW, badgeY = 82;
      const bGrad = ctx.createLinearGradient(badgeX, badgeY, badgeX + badgeW, badgeY + badgeH);
      bGrad.addColorStop(0, 'rgba(229, 193, 107, 0.24)');
      bGrad.addColorStop(1, 'rgba(180, 120, 28, 0.14)');
      drawRoundRect(ctx, badgeX, badgeY, badgeW, badgeH, 16);
      ctx.fillStyle = bGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(243, 217, 139, 0.72)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#f3d98b';
      ctx.font = '700 13.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      ctx.fillText(peakLabel, badgeX + 18, badgeY + 28, badgeW - 36);

      ctx.fillStyle = '#ffffff';
      ctx.font = (hasPushedSub && peakMainText.length > 8)
        ? '900 30px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif'
        : '900 38px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      ctx.fillText(peakMainText, badgeX + 18, badgeY + 70, hasPushedSub ? badgeW - 150 : badgeW - 36);
      if (hasPushedSub) {
        ctx.fillStyle = '#7dd3fc';
        ctx.font = '700 13px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(T.pushedFmt(st.maxAnyVerifiedDiff), badgeX + badgeW - 16, badgeY + 66, 122);
        ctx.textAlign = 'left';
      }
      if (pctInfo) {
        ctx.fillStyle = '#6ee7b7';
        ctx.font = '700 12.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.fillText(`🌟 ${T.pctLine(pctInfo)}`, badgeX + 18, badgeY + 94, badgeW - 36);
      }

      // 4. 4 Crisp KPI Boxes
      const kpis = [
        { label: T.k1, val: T.k1v, sub: T.k1s, col: '#f3d98b' },
        { label: T.k2, val: wrCardVal, sub: wrCardSub, col: !st.winRateIncomplete && st.wr >= 55 ? '#34d399' : '#f3d98b' },
        { label: T.k3, val: st.fastestWin ? DC.fmtTime(st.fastestWin.duration) : '—', sub: st.fastestWin && DC.heroBySlug[st.fastestWin.slug] ? heroDispName(st.fastestWin.slug) : T.k3none, col: '#7dd3fc' },
        codex.souv > 0
          ? { label: T.kCodex, val: `${codex.souv}/${codex.souvTotal}`, sub: `${((codex.souv / codex.souvTotal) * 100).toFixed(1)}% · ${isIntl ? 'Local Codex' : '纪念品全收集'}`, col: '#fde68a' }
          : { label: T.k4, val: st.d1Count > 0 ? `${st.d1Count} ✓` : (st.maxHeal > 0 ? DC.fmtCompact(st.maxHeal) : '—'), sub: T.k4s(st.maxHeal), col: '#34d399' },
      ];
      const kY = 208, kGap = 16, kW = (W - 104 - kGap * 3) / 4, kH = 104;
      kpis.forEach((k, idx) => {
        const kx = 52 + idx * (kW + kGap);
        drawRoundRect(ctx, kx, kY, kW, kH, 12);
        ctx.fillStyle = 'rgba(11, 7, 20, 0.78)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(229, 193, 107, 0.24)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.fillStyle = '#a395ba';
        ctx.font = '600 13px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.fillText(k.label, kx + 16, kY + 28, kW - 32);

        ctx.fillStyle = k.col;
        ctx.font = '800 30px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.fillText(k.val, kx + 16, kY + 67, kW - 32);

        ctx.fillStyle = '#8b7da3';
        ctx.font = '500 12.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.fillText(k.sub, kx + 16, kY + 90, kW - 32);
      });

      // 5. Bottom Left: Top 3 Signature Midway Heroes
      const secY = 336;
      ctx.fillStyle = '#e5c16b';
      ctx.font = '700 15px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      ctx.fillText(T.top3Title, 52, secY + 14);

      const hCardY = secY + 28, hCardW = 228, hCardH = 114, hGap = 14;
      top3.forEach((fh, idx) => {
        const hx = 52 + idx * (hCardW + hGap);
        drawRoundRect(ctx, hx, hCardY, hCardW, hCardH, 12);
        ctx.fillStyle = 'rgba(18, 12, 32, 0.88)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(229, 193, 107, 0.28)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        const himg = heroImgs[idx];
        if (himg) {
          ctx.save();
          drawRoundRect(ctx, hx + 12, hCardY + 12, 68, 90, 8);
          ctx.clip();
          ctx.drawImage(himg, hx + 12, hCardY + 12, 68, 90);
          ctx.restore();
        }
        const hwr = fh.games > 0 ? ((fh.wins / fh.games) * 100).toFixed(0) : '0';
        const hName = heroDispName(fh.slug);
        ctx.fillStyle = '#fff8e1';
        ctx.font = hName.length > 11
          ? '800 15px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif'
          : '800 18px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.fillText(hName, hx + 92, hCardY + 42, hCardW - 102);

        ctx.fillStyle = st.winRateIncomplete ? '#f3d98b' : (Number(hwr) >= 60 ? '#34d399' : '#f3d98b');
        ctx.font = '800 22px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.fillText(st.winRateIncomplete ? (curLang === 'zh' ? `${fh.wins} 胜` : `${fh.wins}W`) : T.wrFmt(hwr), hx + 92, hCardY + 74);

        ctx.fillStyle = '#a395ba';
        ctx.font = '600 13px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.fillText(st.winRateIncomplete ? (curLang === 'zh' ? '仅含 D1 胜局' : 'D1 wins only') : T.gwFmt(fh.games, fh.wins), hx + 92, hCardY + 98);
      });

      // 6. Bottom Right: Community Hook
      const commX = 786, commY = 336, commW = W - 52 - commX, commH = 142;
      drawRoundRect(ctx, commX, commY, commW, commH, 14);
      if (isIntl) {
        const iGrad = ctx.createLinearGradient(commX, commY, commX + commW, commY + commH);
        iGrad.addColorStop(0, 'rgba(14, 165, 233, 0.16)');
        iGrad.addColorStop(1, 'rgba(229, 193, 107, 0.12)');
        ctx.fillStyle = iGrad;
        ctx.fill();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.58)';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        const emSize = 68, emX = commX + 18, emY = commY + 20;
        if (emblemImg) {
          ctx.save();
          drawRoundRect(ctx, emX, emY, emSize, emSize, 14);
          ctx.clip();
          ctx.drawImage(emblemImg, emX, emY, emSize, emSize);
          ctx.restore();
          drawRoundRect(ctx, emX, emY, emSize, emSize, 14);
          ctx.strokeStyle = 'rgba(243, 217, 139, 0.72)';
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
        const txX = commX + 102, maxTxW = commW - 116;
        ctx.fillStyle = '#7dd3fc';
        ctx.font = '800 11.5px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText(T.intlBadge || 'LIVE GLOBAL .DEM HUB', txX, commY + 30, maxTxW);

        ctx.fillStyle = '#fde68a';
        ctx.font = '900 24px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillText('dota2midway.site', txX, commY + 60, maxTxW);

        ctx.fillStyle = '#e2e8f0';
        ctx.font = '700 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText(T.intlLine1, txX, commY + 86, maxTxW);

        ctx.fillStyle = '#a5b4fc';
        ctx.font = '700 12.5px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText(T.intlLine2, commX + 18, commY + 114, commW - 36);

        ctx.fillStyle = '#6ee7b7';
        ctx.font = '700 12px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillText(T.intlLine3, commX + 18, commY + 132, commW - 36);
      } else {
        ctx.fillStyle = 'rgba(16, 185, 129, 0.1)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(229, 193, 107, 0.48)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        const qrBox = 104, qr1X = commX + 16, qrY = commY + 10;
        if (qrImg) {
          drawRoundRect(ctx, qr1X, qrY, qrBox, qrBox, 10);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
          ctx.strokeStyle = 'rgba(52, 211, 153, 0.9)';
          ctx.lineWidth = 1.8;
          ctx.stroke();
          ctx.drawImage(qrImg, qr1X + 4, qrY + 4, qrBox - 8, qrBox - 8);
        }
        ctx.textAlign = 'center';
        ctx.fillStyle = '#6ee7b7';
        ctx.font = '700 11.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.fillText(T.qr1, qr1X + qrBox / 2, qrY + qrBox + 18);
        ctx.textAlign = 'left';

        const infoX = commX + 136, maxInfoW = commW - 148;
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 15px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.fillText(T.commTitle, infoX, commY + 30, maxInfoW);
        ctx.fillStyle = '#fde68a';
        ctx.font = '600 12px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
        ctx.fillText(T.commSub || '', infoX, commY + 52, maxInfoW);
        ctx.fillStyle = '#6ee7b7';
        ctx.font = '700 12.5px ui-monospace, SFMono-Regular, "PingFang SC", monospace';
        ctx.fillText(T.kookLbl, infoX, commY + 78, maxInfoW);
        ctx.fillStyle = '#a5b4fc';
        ctx.font = '700 11.5px ui-monospace, SFMono-Regular, "PingFang SC", monospace';
        ctx.fillText(T.discLbl, infoX, commY + 102, maxInfoW);
        ctx.fillStyle = '#f3d98b';
        ctx.font = '700 12px ui-monospace, SFMono-Regular, monospace';
        ctx.fillText('dota2midway.site', infoX, commY + 126, maxInfoW);
      }

      // 7. Clean Footer Bar
      ctx.strokeStyle = 'rgba(229, 193, 107, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(52, 514);
      ctx.lineTo(W - 52, 514);
      ctx.stroke();

      ctx.fillStyle = '#e5c16b';
      ctx.font = '700 16px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      ctx.fillText(T.foot1, 52, 554, 740);
      ctx.fillStyle = '#a395ba';
      ctx.font = '500 13.5px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      ctx.fillText(T.foot2, 52, 582, 740);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#6ee7b7';
      ctx.font = '700 15px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
      ctx.fillText(T.footR, W - 52, 566, 340);
      ctx.textAlign = 'left';

      return canvas;
    }

    let activeLayout = 'vertical'; // 'vertical' (1080x1440) | 'landscape' (1200x630)
    const canvases = {
      vertical: renderVerticalCanvas(),
      landscape: renderLandscapeCanvas(),
    };
    const dataUrls = { vertical: '', landscape: '' };
    try {
      dataUrls.vertical = canvases.vertical.toDataURL('image/png');
      dataUrls.landscape = canvases.landscape.toDataURL('image/png');
    } catch {
      DC.toast(isIntl ? 'Failed to render PNG, please retry.' : '生成图片失败，请重试', 'error');
      return;
    }

    let modal = document.getElementById('pl-share-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'pl-share-modal';
      modal.className = 'modal-backdrop';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      document.body.appendChild(modal);
    }

    const renderShareModal = () => {
      const isVert = activeLayout === 'vertical';
      const curUrl = dataUrls[activeLayout];
      const filename = `dota2midway_${isVert ? 'poster' : 'card'}_${plState.accountId}.png`;
      modal.innerHTML = `
        <div class="modal-panel" style="max-width:${isVert ? '620px' : '880px'};width:94vw;max-height:92vh;overflow-y:auto;padding:18px 20px;background:linear-gradient(180deg,rgba(28,19,44,0.98),rgba(14,9,24,0.99));border:1px solid rgba(229,193,107,0.45);border-radius:16px;box-shadow:0 24px 60px rgba(0,0,0,0.75)">
          <div class="flex-between" style="margin-bottom:10px;gap:8px;flex-wrap:wrap">
            <div>
              <h3 class="display-title text-gold-bright" style="font-size:17.5px;margin:0">${DC.esc(T.mTitle)}</h3>
              <p class="text-dim" style="margin:3px 0 0;font-size:12px">${DC.esc(T.mSub)}</p>
            </div>
            <button type="button" class="btn-ghost btn-xs" id="pl-share-close">${DC.esc(T.mClose)}</button>
          </div>
          <div class="flex-row" style="gap:8px;margin-bottom:12px;flex-wrap:wrap">
            <button type="button" class="pill-tab${isVert ? ' is-active' : ''}" data-pl-card-layout="vertical">${DC.esc(T.btnVert)}</button>
            <button type="button" class="pill-tab${!isVert ? ' is-active' : ''}" data-pl-card-layout="landscape">${DC.esc(T.btnLand)}</button>
          </div>
          <div style="border-radius:12px;overflow:hidden;border:1px solid rgba(229,193,107,0.35);background:#0c0716;display:flex;justify-content:center">
            <img src="${curUrl}" alt="${DC.esc(pName)} Midway of Madness Report Card" style="display:block;width:100%;max-height:${isVert ? '64vh' : '58vh'};object-fit:contain">
          </div>
          <div class="flex-between" style="margin-top:14px;gap:10px;flex-wrap:wrap">
            <span class="text-muted" style="font-size:11.5px;max-width:340px">
              ${hasGoldFrame
                ? `${DC.renderSponsorBadge(sponsor, { compact: true })} <span style="margin-left:6px">${DC.esc(T.mGoldOn)}</span>`
                : sponsor
                  ? `${DC.renderSponsorBadge(sponsor, { compact: true })} <span style="margin-left:6px">${DC.esc(T.mBadgeOn)}</span>`
                  : DC.esc(T.mNote)}
            </span>
            <div class="flex-wrap" style="gap:8px">
              ${!hasGoldFrame ? `<button type="button" class="btn-ghost btn-sm" id="pl-share-sponsor-btn" style="border-color:rgba(243,217,139,0.5);color:#fde68a">${DC.esc(T.mSponsorBtn)}</button>` : ''}
              <button type="button" class="btn-ghost btn-sm" id="pl-share-copy-img" style="border-color:rgba(52,211,153,0.55);color:#6ee7b7">${DC.esc(T.mCopyImg)}</button>
              <button type="button" class="btn-ghost btn-sm" id="pl-share-copy-url">${DC.esc(T.mCopyUrl)}</button>
              <a href="${curUrl}" download="${DC.esc(filename)}" class="btn-gold btn-sm">${DC.esc(T.mDownload)}</a>
            </div>
          </div>
        </div>
      `;

      const closeModal = () => {
        modal.classList.remove('open');
        modal.hidden = true;
        modal.style.display = 'none';
      };
      modal.onclick = (ev) => { if (ev.target === modal) closeModal(); };
      const closeBtn = modal.querySelector('#pl-share-close');
      if (closeBtn) closeBtn.onclick = closeModal;

      modal.querySelectorAll('[data-pl-card-layout]').forEach((btn) => {
        btn.onclick = () => {
          const nextL = btn.getAttribute('data-pl-card-layout');
          if (nextL && nextL !== activeLayout) {
            activeLayout = nextL;
            renderShareModal();
          }
        };
      });

      const copyImgBtn = modal.querySelector('#pl-share-copy-img');
      if (copyImgBtn) {
        copyImgBtn.onclick = async () => {
          const cv = canvases[activeLayout];
          if (!cv || !navigator.clipboard || typeof window.ClipboardItem === 'undefined') {
            DC.toast(T.mImgCopyFail, 'warn', 3200);
            return;
          }
          try {
            const blob = await new Promise((resolve) => cv.toBlob(resolve, 'image/png'));
            if (!blob) throw new Error('no blob');
            await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })]);
            DC.toast(T.mImgCopied, 'success', 3200);
          } catch {
            DC.toast(T.mImgCopyFail, 'warn', 3200);
          }
        };
      }

      const copyUrlBtn = modal.querySelector('#pl-share-copy-url');
      if (copyUrlBtn) {
        copyUrlBtn.onclick = () => {
          const url = isIntl
            ? `https://dota2midway.site/?lang=${encodeURIComponent(curLang)}#/player/${plState.accountId}`
            : `https://dota2midway.site/#/player/${plState.accountId}`;
          DC.copyText(url).then((ok) => DC.toast(ok ? T.mCopied(url) : url, ok ? 'success' : 'info'));
        };
      }

      const sponsorUnlockBtn = modal.querySelector('#pl-share-sponsor-btn');
      if (sponsorUnlockBtn) {
        sponsorUnlockBtn.onclick = () => {
          closeModal();
          DC.openSponsorModal();
        };
      }
    };

    renderShareModal();
    modal.hidden = false;
    modal.style.display = 'flex';
    modal.classList.add('open');
  }

  function bindPlayerEvents() {
    if (!plContainer) return;
    const inp = plContainer.querySelector('#pl-search-input');
    if (inp) {
      inp.addEventListener('input', () => { plState.query = inp.value; });
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); lookupPlayerByQuery(inp.value); }
      });
    }
    const sbtn = plContainer.querySelector('#pl-search-btn');
    if (sbtn) {
      sbtn.addEventListener('click', () => lookupPlayerByQuery(inp ? inp.value : plState.query));
    }
    const rbtn = plContainer.querySelector('#pl-refresh-btn');
    if (rbtn && plState.accountId) {
      rbtn.addEventListener('click', () => loadPlayerProfile(plState.accountId, true));
    }
    const syncBtn = plContainer.querySelector('#pl-instant-sync-btn');
    if (syncBtn && plState.accountId) {
      syncBtn.addEventListener('click', () => {
        const unverifiedMids = plState.matches
          .filter((m) => m.duration >= 600 && (!plState.d1ById[m.match_id] || !Number(plState.d1ById[m.match_id].difficulty || 0)))
          .slice(0, 12)
          .map((m) => m.match_id);
        triggerInstantPlayerSync(plState.accountId, unverifiedMids, true);
      });
    }
    const shareBtn = plContainer.querySelector('#pl-share-card-btn');
    if (shareBtn && plState.accountId) {
      shareBtn.addEventListener('click', () => openPlayerShareCardModal());
    }
    const overlayBtn = plContainer.querySelector('#pl-overlay-btn');
    if (overlayBtn && plState.accountId) {
      overlayBtn.addEventListener('click', () => openStreamOverlayModal());
    }
    const copyLinkBtn = plContainer.querySelector('#pl-copy-link-btn');
    if (copyLinkBtn && plState.accountId) {
      copyLinkBtn.addEventListener('click', () => {
        const url = `https://dota2midway.site/#/player/${plState.accountId}`;
        DC.copyText(url).then((ok) => DC.toast(ok ? `🔗 已复制战绩页链接：${url}` : url, ok ? 'success' : 'info'));
      });
    }
    const hsel = plContainer.querySelector('#pl-hero-sel');
    if (hsel) {
      hsel.addEventListener('change', () => {
        plState.filterHero = hsel.value;
        renderPlayerDOM();
      });
    }

    plContainer.onclick = (e) => {
      const target = e.target;
      if (!target || !target.closest) return;

      const demo = target.closest('[data-pl-demo]');
      if (demo) {
        const aid = demo.getAttribute('data-pl-demo');
        if (aid) {
          window.history.replaceState(null, '', `#/player/${aid}`);
          loadPlayerProfile(aid, true);
        }
        return;
      }

      const pick = target.closest('[data-pl-pick]');
      if (pick) {
        const aid = pick.getAttribute('data-pl-pick');
        if (aid) {
          window.history.replaceState(null, '', `#/player/${aid}`);
          loadPlayerProfile(aid, true);
        }
        return;
      }

      const fhero = target.closest('[data-pl-fhero]');
      if (fhero) {
        const slug = fhero.getAttribute('data-pl-fhero');
        plState.filterHero = plState.filterHero === slug ? '' : slug;
        renderPlayerDOM();
        return;
      }

      if (target.closest('[data-pl-clear-hero]')) {
        plState.filterHero = '';
        renderPlayerDOM();
        return;
      }

      const resBtn = target.closest('[data-pl-res]');
      if (resBtn) {
        plState.filterResult = resBtn.getAttribute('data-pl-res') || 'all';
        renderPlayerDOM();
        return;
      }

      const openRun = target.closest('[data-pl-open-run]');
      if (openRun) {
        const mid = openRun.getAttribute('data-pl-open-run');
        if (mid) openRunReportById(mid, plState.accountId);
        return;
      }

      const pushBtn = target.closest('[data-pl-push]');
      if (pushBtn && !pushBtn.disabled) {
        const mid = pushBtn.getAttribute('data-pl-push');
        if (mid) pushPlayerMatchToLeaderboard(mid);
      }
    };
  }

  function renderPlayerView(container, params) {
    injectStyles();
    plContainer = container;
    loadMidwayKingsTop3();

    const wantAutoCard = Boolean(params && (params.card === '1' || params.card === 'true' || params.export === '1'));
    const paramId = params && (params.id || params.arg);
    if (paramId) {
      const aid = parseSteamAccountId(paramId);
      if (aid && aid !== plState.accountId) {
        Promise.resolve(loadPlayerProfile(aid)).then(() => {
          if (wantAutoCard && plState.accountId === aid) {
            setTimeout(() => openPlayerShareCardModal(), 250);
          }
        });
        return;
      }
      if (aid && aid === plState.accountId && wantAutoCard) {
        renderPlayerDOM();
        setTimeout(() => openPlayerShareCardModal(), 150);
        return;
      }
    }
    renderPlayerDOM();
    if (plState.accountId && plState.syncStatus === 'running' && plState.syncAid === plState.accountId && !plState.syncPollTimer) {
      const stNow = computePlayerStats();
      startPlayerSyncPoll(plState.accountId, plState.d1Runs.length, stNow.maxVerifiedDiff || 0, true);
    }
  }

  // ==========================================================================
  // VIEW 3: #/pro — Liquipedia Pro Players Verified Leaderboard
  // ==========================================================================
  let proContainer = null;
  const proState = {
    tab: 'players',       // 'players' | 'runs'
    region: 'all',        // 'all' | 'cn' | 'intl'
    sort: 'diff',         // 'diff' | 'wins' | 'games' | 'speed'
    verifiedOnly: false,
    q: '',
  };

  const PRO_COUNTRY_CN = {
    cn: '中国', tw: '中国台湾', hk: '中国香港', mo: '中国澳门',
    ru: '俄罗斯', ua: '乌克兰', by: '白俄罗斯', kz: '哈萨克斯坦', kg: '吉尔吉斯斯坦', uz: '乌兹别克斯坦', ge: '格鲁吉亚', am: '亚美尼亚', md: '摩尔多瓦',
    us: '美国', ca: '加拿大', mx: '墨西哥',
    se: '瑞典', dk: '丹麦', fi: '芬兰', no: '挪威', is: '冰岛',
    de: '德国', fr: '法国', gb: '英国', uk: '英国', nl: '荷兰', be: '比利时', ch: '瑞士', at: '奥地利', es: '西班牙', it: '意大利', pt: '葡萄牙', ie: '爱尔兰',
    cz: '捷克', sk: '斯洛伐克', pl: '波兰', hu: '匈牙利', ro: '罗马尼亚', bg: '保加利亚', hr: '克罗地亚', rs: '塞尔维亚', ba: '波黑', si: '斯洛文尼亚', mk: '北马其顿', gr: '希腊', ee: '爱沙尼亚', lv: '拉脱维亚', lt: '立陶宛',
    il: '以色列', jo: '约旦', lb: '黎巴嫩', tr: '土耳其', ir: '伊朗', sa: '沙特', ae: '阿联酋',
    kr: '韩国', jp: '日本', mn: '蒙古', my: '马来西亚', ph: '菲律宾', id: '印尼', sg: '新加坡', th: '泰国', vn: '越南', la: '老挝', kh: '柬埔寨', pk: '巴基斯坦', in: '印度',
    au: '澳大利亚', nz: '新西兰',
    pe: '秘鲁', br: '巴西', ar: '阿根廷', bo: '玻利维亚', cl: '智利', co: '哥伦比亚', ve: '委内瑞拉', ec: '厄瓜多尔', uy: '乌拉圭', py: '巴拉圭',
    cr: '哥斯达黎加', pa: '巴拿马', do: '多米尼加', gt: '危地马拉', hn: '洪都拉斯', sv: '萨尔瓦多', pr: '波多黎各',
    me: '黑山', al: '阿尔巴尼亚', az: '阿塞拜疆', cy: '塞浦路斯', mt: '马耳他', lu: '卢森堡',
    za: '南非', eg: '埃及', dz: '阿尔及利亚', tn: '突尼斯', ma: '摩洛哥', iq: '伊拉克', sy: '叙利亚', kw: '科威特', qa: '卡塔尔', bh: '巴林', om: '阿曼',
    mm: '缅甸', bd: '孟加拉国', lk: '斯里兰卡', np: '尼泊尔', bn: '文莱',
  };

  const _regionDisplayCache = {};
  function getLocalizedCountryName(cc) {
    const lang = (DC.state && DC.state.lang) || 'zh';
    if (lang === 'zh') return PRO_COUNTRY_CN[cc] || cc.toUpperCase();
    try {
      if (!_regionDisplayCache[lang]) {
        _regionDisplayCache[lang] = new Intl.DisplayNames([lang], { type: 'region' });
      }
      return _regionDisplayCache[lang].of(cc.toUpperCase()) || cc.toUpperCase();
    } catch {
      return cc.toUpperCase();
    }
  }

  const steamCountryCache = {};
  const COUNTRY_UI_I18N = {
    zh: {
      global: '全球',
      proTip: (n) => `${n}（Liquipedia 认证国籍）`,
      steamTip: (n) => `${n}（Steam 资料所属国籍）`,
      globalTip: '全球（Steam 未公开所属国籍）',
      proBadge: (n) => n,
      steamBadge: (n) => `${n} · Steam`,
      globalBadge: '全球',
      squadPrefix: '队伍国籍：',
      restUnknown: '其余未公开',
      proShort: '认证',
      steamShort: 'Steam',
    },
    en: {
      global: 'Global',
      proTip: (n) => `${n} (Verified Pro Nationality)`,
      steamTip: (n) => `${n} (Steam Profile Country)`,
      globalTip: 'Global (Steam Country Not Set)',
      proBadge: (n) => n,
      steamBadge: (n) => `${n} · Steam`,
      globalBadge: 'Global',
      squadPrefix: 'Squad Regions: ',
      restUnknown: 'others unset',
      proShort: 'Pro',
      steamShort: 'Steam',
    },
    ru: {
      global: 'Мир',
      proTip: (n) => `${n} (Подтв. гражданство про)`,
      steamTip: (n) => `${n} (Страна профиля Steam)`,
      globalTip: 'Мир (Страна Steam не указана)',
      proBadge: (n) => n,
      steamBadge: (n) => `${n} · Steam`,
      globalBadge: 'Мир',
      squadPrefix: 'Страны команды: ',
      restUnknown: 'ост. не указаны',
      proShort: 'Про',
      steamShort: 'Steam',
    },
    es: {
      global: 'Global',
      proTip: (n) => `${n} (Nacionalidad Pro verificada)`,
      steamTip: (n) => `${n} (País de perfil Steam)`,
      globalTip: 'Global (País Steam no indicado)',
      proBadge: (n) => n,
      steamBadge: (n) => `${n} · Steam`,
      globalBadge: 'Global',
      squadPrefix: 'Regiones del equipo: ',
      restUnknown: 'otros sin país',
      proShort: 'Pro',
      steamShort: 'Steam',
    },
    th: {
      global: 'ทั่วโลก',
      proTip: (n) => `${n} (สัญชาติโปรที่ยืนยันแล้ว)`,
      steamTip: (n) => `${n} (ประเทศในโปรไฟล์ Steam)`,
      globalTip: 'ทั่วโลก (ไม่ได้ระบุประเทศใน Steam)',
      proBadge: (n) => n,
      steamBadge: (n) => `${n} · Steam`,
      globalBadge: 'ทั่วโลก',
      squadPrefix: 'ประเทศของทีม: ',
      restUnknown: 'ที่เหลือไม่ระบุ',
      proShort: 'โปร',
      steamShort: 'Steam',
    },
  };

  function ccToFlagEmoji(cc) {
    return cc.toUpperCase().replace(/./g, (ch) => String.fromCodePoint(127397 + ch.charCodeAt(0)));
  }

  function resolvePlayerCountry(accountId, steamCcOverride) {
    const lang = (DC.state && DC.state.lang) || 'zh';
    const L = COUNTRY_UI_I18N[lang] || COUNTRY_UI_I18N.zh;
    const aidStr = accountId ? String(accountId).replace(/\D/g, '') : '';

    // 1. Verified Pro/Streamer nationality from Liquipedia (highest priority)
    const pro = aidStr ? DC.getPro(aidStr) : null;
    if (pro && pro.country) {
      let cc = String(pro.country).trim().toLowerCase();
      if (cc === 'uk') cc = 'gb';
      if (/^[a-z]{2}$/.test(cc)) {
        const name = getLocalizedCountryName(cc);
        const flag = ccToFlagEmoji(cc);
        return { cc, flag, name, source: 'pro', tip: `${flag} ${L.proTip(name)}`, badgeLabel: L.proBadge(name) };
      }
    }

    // 2. Steam Profile Country (loccountrycode)
    let scc = String(steamCcOverride || (aidStr && steamCountryCache[aidStr]) || '').trim().toLowerCase();
    if (scc === 'uk') scc = 'gb';
    if (/^[a-z]{2}$/.test(scc)) {
      const name = getLocalizedCountryName(scc);
      const flag = ccToFlagEmoji(scc);
      return { cc: scc, flag, name, source: 'steam', tip: `${flag} ${L.steamTip(name)}`, badgeLabel: L.steamBadge(name) };
    }

    // 3. Fallback: Global
    return { cc: '', flag: '🌍', name: L.global, source: 'global', tip: `🌍 ${L.globalTip}`, badgeLabel: L.globalBadge };
  }

  function renderRunCountryBadges(run) {
    const lang = (DC.state && DC.state.lang) || 'zh';
    const L = COUNTRY_UI_I18N[lang] || COUNTRY_UI_I18N.zh;
    const squad = Array.isArray(run && run.squad) ? run.squad : [];
    const byCc = new Map();
    let unknownCnt = 0;

    squad.forEach((m) => {
      const aid = m && (m.account_id || m.accountId);
      const ci = resolvePlayerCountry(aid, m && m.country);
      if (!ci.cc) {
        unknownCnt += 1;
        return;
      }
      if (!byCc.has(ci.cc)) {
        byCc.set(ci.cc, { ...ci, count: 0, proCount: 0 });
      }
      const entry = byCc.get(ci.cc);
      entry.count += 1;
      if (ci.source === 'pro') {
        entry.proCount += 1;
        entry.source = 'pro';
      }
    });

    if (!byCc.size) {
      return `<span class="lb-country-flag" title="🌍 ${DC.esc(L.globalTip)}" style="font-size:14px;line-height:1;cursor:help">🌍</span>`;
    }

    const sorted = [...byCc.values()].sort((a, b) => (b.count - a.count) || (b.proCount - a.proCount));
    if (sorted.length === 1) {
      const only = sorted[0];
      const tip = only.proCount > 0 ? `${only.flag} ${L.proTip(only.name)}` : `${only.flag} ${L.steamTip(only.name)}`;
      return `<span class="lb-country-flag" title="${DC.esc(tip)}" style="font-size:14px;line-height:1;cursor:help">${only.flag}</span>`;
    }

    const flagsHtml = sorted.slice(0, 2).map((x) => x.flag).join('');
    const parts = sorted.map((x) => `${x.flag} ${x.name}×${x.count}(${x.proCount > 0 ? L.proShort : L.steamShort})`);
    if (unknownCnt > 0) parts.push(`${L.restUnknown}×${unknownCnt}`);
    const tip = `${L.squadPrefix}${parts.join(' · ')}`;
    return `<span class="lb-country-flag" title="${DC.esc(tip)}" style="font-size:13.5px;line-height:1;letter-spacing:-1px;cursor:help">${flagsHtml}</span>`;
  }

  function getProCountryInfo(p) {
    const localPro = p && p.account_id ? DC.getPro(p.account_id) : null;
    const rawCc = (localPro && typeof localPro.country === 'string') ? localPro.country : (p && p.country);
    let cc = String(rawCc || '').trim().toLowerCase();
    if ((!cc || cc.length !== 2) && isProCN(p)) cc = 'cn';
    if (cc === 'uk') cc = 'gb';
    if (!/^[a-z]{2}$/.test(cc)) {
      return { cc: '', flag: '🌍', cn: '' };
    }
    const flag = cc.toUpperCase().replace(/./g, (ch) => String.fromCodePoint(127397 + ch.charCodeAt(0)));
    return { cc, flag, cn: getLocalizedCountryName(cc) };
  }

  function isProCN(p) {
    if (!p) return false;
    const localPro = p.account_id ? DC.getPro(p.account_id) : null;
    const reg = String((localPro && localPro.region) || p.region || '').toUpperCase();
    const cc = String((localPro && typeof localPro.country === 'string' ? localPro.country : p.country) || '').toLowerCase();
    const tag = String(p.team_tag || '').toUpperCase();
    const team = String(p.team_name || '').toLowerCase();
    if (cc && cc !== 'cn' && cc !== 'hk' && cc !== 'tw' && cc !== 'mo') return false;
    return reg === 'CN' || cc === 'cn' || tag === 'OB' || tag === 'XG' || tag === 'LGD' || tag === 'TT' || tag === 'IG' || (tag === 'AR' && team.includes('azure')) || tag === 'YB' || tag === 'VG';
  }

  function formatProUpdatedAt(ts) {
    const n = Number(ts || 0);
    if (!n) return '实时同步';
    const d = new Date(n * 1000);
    const pad = (v) => String(v).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function formatBossShort(boss) {
    const s = String(boss || '');
    if (!s) return '🎭 木偶王';
    if (s.includes('阿哈利姆') || s.toLowerCase().includes('aghanim')) return '🔮 阿哈利姆';
    return '🎭 木偶王';
  }

  function renderPlatformPill(platform) {
    const p = String(platform || '').trim();
    if (!p) return '';
    if (p === '斗鱼') {
      return `<span class="tag-pill" style="font-size:10.5px;padding:0 6px;color:#fed7aa;border-color:rgba(249,115,22,0.55);background:rgba(234,88,12,0.22)">🐟 斗鱼</span>`;
    }
    if (p === '虎牙') {
      return `<span class="tag-pill" style="font-size:10.5px;padding:0 6px;color:#fef08a;border-color:rgba(234,179,8,0.55);background:rgba(202,138,4,0.22)">🐯 虎牙</span>`;
    }
    if (p === 'Twitch') {
      return `<span class="tag-pill" style="font-size:10.5px;padding:0 6px;color:#e9d5ff;border-color:rgba(168,85,247,0.58);background:rgba(147,51,234,0.24)">🟣 Twitch</span>`;
    }
    return `<span class="tag-pill" style="font-size:10.5px;padding:0 6px">${DC.esc(p)}</span>`;
  }

  function getFilteredProPlayers(players) {
    const q = String(proState.q || '').trim().toLowerCase();
    let list = players.filter((p) => {
      if (proState.region === 'cn' && !isProCN(p)) return false;
      if (proState.region === 'intl' && isProCN(p)) return false;
      if (proState.region === 'cn_live' && !['斗鱼', '虎牙'].includes(String(p.platform || ''))) return false;
      if (proState.region === 'twitch' && String(p.platform || '') !== 'Twitch') return false;
      if (proState.verifiedOnly && !(p.max_win_diff > 0)) return false;
      if (q) {
        const hay = `${p.name || ''} ${p.team_tag || ''} ${p.team_name || ''} ${p.platform || ''} ${p.account_id || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list = list.slice();
    if (proState.sort === 'wins') {
      list.sort((a, b) => (b.d1_wins - a.d1_wins) || (b.max_win_diff - a.max_win_diff) || (b.midway_games - a.midway_games));
    } else if (proState.sort === 'games') {
      list.sort((a, b) => (Math.max(b.d1_matches, b.midway_games) - Math.max(a.d1_matches, a.midway_games)) || (b.max_win_diff - a.max_win_diff));
    } else if (proState.sort === 'speed') {
      list.sort((a, b) => {
        const sa = a.best_clear_sec > 0 ? a.best_clear_sec : 999999;
        const sb = b.best_clear_sec > 0 ? b.best_clear_sec : 999999;
        if (sa !== sb) return sa - sb;
        return b.max_win_diff - a.max_win_diff;
      });
    } else {
      list.sort((a, b) => (a.rank || 9999) - (b.rank || 9999));
    }
    return list;
  }

  function renderProPodium(players) {
    const top3 = players.filter((p) => p.max_win_diff > 0).slice(0, 3);
    if (!top3.length) return '';
    const medals = ['🥇 #1 职业第一', '🥈 #2 职业第二', '🥉 #3 职业第三'];
    return `
      <div class="pro-podium-grid">
        ${top3.map((p, idx) => {
          const rankCls = `is-rank-${idx + 1}`;
          const tag = p.team_tag ? `<span class="pro-team-tag">[${DC.esc(p.team_tag)}]</span>` : '';
          const cInfo = getProCountryInfo(p);
          const wr = p.d1_matches > 0 ? `${p.d1_winrate}%` : '—';
          const clearStr = p.best_clear_sec > 0 ? DC.fmtTime(p.best_clear_sec) : '—';
          return `
            <div class="pro-podium-card ${rankCls}">
              <div class="flex-between" style="gap:8px">
                <span class="pro-rank-badge r${idx + 1}">${medals[idx]}</span>
                <span class="pro-diff-pill${p.max_win_diff >= 15 ? ' is-high' : ''}">难 ${p.max_win_diff} ✓</span>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                <div style="min-width:0">
                  <div style="font-size:17px;font-weight:900;color:var(--text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><span title="${DC.esc(cInfo.cn || '国际区')}" style="margin-right:4px">${cInfo.flag}</span>${tag}<span data-no-i18n>${DC.esc(p.name)}</span> ${renderPlatformPill(p.platform)}</div>
                  <div class="text-dim tabular" style="font-size:11.5px;margin-top:2px">
                    ${cInfo.cn ? `${DC.esc(cInfo.cn)} · ` : ''}${p.team_name ? `${DC.esc(p.team_name)} · ` : ''}D1 实证 <strong class="text-emerald">${p.d1_wins}胜</strong>/${p.d1_losses}负 (${wr})
                  </div>
                </div>
                ${p.liquipedia ? `<a href="${DC.esc(p.liquipedia)}" target="_blank" rel="noopener" class="pro-lp-link" title="打开 Liquipedia 词条">LP ↗</a>` : ''}
              </div>
              <div class="flex-between" style="gap:8px;padding-top:4px;border-top:1px solid rgba(255,255,255,0.06)">
                <div>
                  <div class="text-muted" style="font-size:10.5px">常用英雄</div>
                  <div style="margin-top:3px">${renderHeroMiniAvatars(p.top_heroes)}</div>
                </div>
                <div style="text-align:right">
                  <div class="text-muted" style="font-size:10.5px">最高难耗时</div>
                  <div class="text-gold-bright tabular" style="font-size:14px;font-weight:800;margin-top:2px">⏱ ${DC.esc(clearStr)}</div>
                </div>
              </div>
              <div class="flex-between" style="gap:8px;margin-top:auto">
                ${p.best_match_id ? `<button type="button" class="btn-ghost btn-xs" data-pro-open-run="${DC.esc(p.best_match_id)}" data-pro-aid="${DC.esc(p.account_id)}">🔬 难${p.max_win_diff}战报 #${DC.esc(p.best_match_id)}</button>` : '<span></span>'}
                <a href="#/player?id=${DC.esc(p.account_id)}" class="btn-gold btn-xs" style="text-decoration:none;white-space:nowrap">查战绩 →</a>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderProPlayersTable(players, totalActive) {
    const filtered = getFilteredProPlayers(players);
    const cnCount = players.filter(isProCN).length;
    const intlCount = players.length - cnCount;
    const cnLiveCount = players.filter((p) => ['斗鱼', '虎牙'].includes(String(p.platform || ''))).length;
    const twitchCount = players.filter((p) => String(p.platform || '') === 'Twitch').length;
    const verifiedCount = players.filter((p) => p.max_win_diff > 0).length;

    return `
      <div class="filter-bar" style="margin-bottom:12px">
        <div class="flex-wrap" style="gap:6px">
          <button type="button" class="pill-tab${proState.region === 'all' ? ' is-active' : ''}" data-pro-reg="all">全部 (${players.length})</button>
          <button type="button" class="pill-tab${proState.region === 'cn_live' ? ' is-active' : ''}" data-pro-reg="cn_live">🐟 斗鱼/虎牙主播 (${cnLiveCount})</button>
          <button type="button" class="pill-tab${proState.region === 'twitch' ? ' is-active' : ''}" data-pro-reg="twitch">🟣 Twitch 主播 (${twitchCount})</button>
          <button type="button" class="pill-tab${proState.region === 'cn' ? ' is-active' : ''}" data-pro-reg="cn">🇨🇳 全部国区 (${cnCount})</button>
          <button type="button" class="pill-tab${proState.region === 'intl' ? ' is-active' : ''}" data-pro-reg="intl">🌍 国际巨星 (${intlCount})</button>
        </div>

        <select id="pro-sort-sel" class="dc-select" style="min-width:168px">
          <option value="diff"${proState.sort === 'diff' ? ' selected' : ''}>🏔️ 按最高实证难度排序</option>
          <option value="wins"${proState.sort === 'wins' ? ' selected' : ''}>🏆 按实证胜场最多排序</option>
          <option value="games"${proState.sort === 'games' ? ' selected' : ''}>📊 按迷乱场次最多排序</option>
          <option value="speed"${proState.sort === 'speed' ? ' selected' : ''}>⚡ 按最快通关耗时排序</option>
        </select>

        <label class="flex-row" style="gap:6px;font-size:12.5px;cursor:pointer;padding:0 6px;user-select:none">
          <input type="checkbox" id="pro-verified-chk"${proState.verifiedOnly ? ' checked' : ''} style="accent-color:var(--gold)">
          <span>仅看已实证上榜 (${verifiedCount})</span>
        </label>

        <input type="search" id="pro-search-inp" class="dc-input" value="${DC.esc(proState.q)}" placeholder="搜索选手名 / 战队 / Steam ID…" style="flex:1;min-width:190px">
      </div>

      <div class="pro-table-wrap">
        <table class="pro-table">
          <thead>
            <tr>
              <th style="width:62px">排名</th>
              <th>职业选手 & 战队</th>
              <th>最高实证难度</th>
              <th>实证战绩 (D1)</th>
              <th>近期迷乱 (OD)</th>
              <th>常用英雄</th>
              <th>最高难通关局</th>
              <th style="text-align:right">战绩</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.length ? filtered.map((p, idx) => {
              const displayRank = proState.sort === 'diff' && proState.region === 'all' && !proState.q ? p.rank : (idx + 1);
              const rCls = displayRank === 1 ? ' r1' : displayRank === 2 ? ' r2' : displayRank === 3 ? ' r3' : '';
              const tag = p.team_tag ? `<span class="pro-team-tag">[${DC.esc(p.team_tag)}]</span>` : '';
              const cInfo = getProCountryInfo(p);
              const regFlag = cInfo.flag;
              const diffHtml = p.max_win_diff > 0
                ? `<span class="pro-diff-pill${p.max_win_diff >= 15 ? ' is-high' : ''}">难 ${p.max_win_diff} ✓</span>`
                : (p.max_any_diff > 0
                  ? `<span class="pro-diff-pill is-pending" title="暂未录到通关胜局；已录到最高参战（含蹭车）为难 ${p.max_any_diff} 败局">暂未通关 (参战难${p.max_any_diff})</span>`
                  : `<span class="pro-diff-pill is-pending" title="该选手上次游玩迷乱奇境已超 7 天（V社官方已清理旧 .dem 录像）或关闭了公开比赛数据；开新局后将自动追踪实证">无近7天录像</span>`);
              const d1Stats = p.d1_matches > 0
                ? `<span class="tabular"><strong class="text-emerald">${p.d1_wins}胜</strong> / ${p.d1_losses}负 <span class="text-muted">(${p.d1_winrate}%)</span></span>`
                : `<span class="text-muted">—</span>`;
              const odStats = p.midway_games > 0
                ? `<span class="tabular"><strong>${p.midway_games}${p.midway_games >= 50 ? '+' : ''}</strong> 局 <span class="text-dim">(${p.midway_wins}胜)</span></span>`
                : `<span class="text-muted">—</span>`;
              const bestCell = p.best_match_id
                ? `<div class="flex-row" style="gap:6px;flex-wrap:wrap">
                    <span class="text-gold-bright tabular" style="font-weight:800">⏱ ${p.best_clear_sec > 0 ? DC.fmtTime(p.best_clear_sec) : '—'}</span>
                    <button type="button" class="btn-ghost btn-xs tabular" data-pro-open-run="${DC.esc(p.best_match_id)}" data-pro-aid="${DC.esc(p.account_id)}" title="点击查看该局 .dem 深度战报与出装">战报 #${DC.esc(p.best_match_id)}</button>
                    <button type="button" class="btn-ghost btn-xs" data-pro-copy="${DC.esc(p.best_match_id)}" title="复制录像编号">📋</button>
                  </div>`
                : (p.max_any_diff > 0
                  ? `<span class="text-muted" style="font-size:12px">已有实证败局 · 待首胜</span>`
                  : `<span class="text-muted" style="font-size:12px" title="V社官方仅保留近7天 .dem 录像，若选手后续开新局将自动追踪实证">旧录像已过期 / 隐私（开新局自动追踪）</span>`);
              return `
                <tr>
                  <td><span class="pro-rank-badge${rCls}">#${displayRank}</span></td>
                  <td>
                    <div class="flex-row" style="gap:6px;flex-wrap:wrap">
                      <span title="${DC.esc(cInfo.cn || '国际区')}" style="font-size:14px;line-height:1">${regFlag}</span>
                      ${tag}
                      <a href="#/player?id=${DC.esc(p.account_id)}" style="font-weight:800;color:var(--text);text-decoration:none" data-no-i18n>${DC.esc(p.name)}</a>
                      ${renderPlatformPill(p.platform)}
                      ${p.liquipedia ? `<a href="${DC.esc(p.liquipedia)}" target="_blank" rel="noopener" class="pro-lp-link">LP ↗</a>` : ''}
                    </div>
                    <div class="text-muted tabular" style="font-size:11px;margin-top:2px">
                      ${cInfo.cn ? `${DC.esc(cInfo.cn)} · ` : ''}${p.team_name ? `${DC.esc(p.team_name)} · ` : ''}ID ${DC.esc(p.account_id)}
                    </div>
                  </td>
                  <td>${diffHtml}</td>
                  <td>${d1Stats}</td>
                  <td>${odStats}</td>
                  <td>${p.top_heroes && p.top_heroes.length ? renderHeroMiniAvatars(p.top_heroes) : '<span class="text-muted">—</span>'}</td>
                  <td>${bestCell}</td>
                  <td style="text-align:right;white-space:nowrap">
                    <a href="#/player?id=${DC.esc(p.account_id)}" class="btn-gold btn-xs" style="text-decoration:none">查战绩 →</a>
                  </td>
                </tr>
              `;
            }).join('') : `
              <tr>
                <td colspan="8" style="text-align:center;padding:30px;color:var(--text-dim)">
                  没有匹配筛选条件的职业选手，请调整搜索词或地区筛选。
                </td>
              </tr>
            `}
          </tbody>
        </table>
      </div>
      <div class="text-dim tabular" style="font-size:12px;margin-top:10px">
        显示 ${filtered.length} / ${totalActive} 位活跃迷乱职业选手 · 排序默认规则：最高 .dem 实证通关难度 → 该难度最快耗时 → D1 实证胜场
      </div>
    `;
  }

  function renderProTopRunsTable(runs) {
    if (!runs.length) {
      return `<div class="theater-frame" style="text-align:center;padding:30px;color:var(--text-dim)">暂无职业选手 .dem 实证通关对局记录。</div>`;
    }
    return `
      <div class="pro-table-wrap">
        <table class="pro-table">
          <thead>
            <tr>
              <th style="width:56px">#</th>
              <th>实证难度</th>
              <th>参赛职业选手</th>
              <th>4 人阵容</th>
              <th>通关耗时</th>
              <th>Boss</th>
              <th>总伤害</th>
              <th style="text-align:right">录像战报</th>
            </tr>
          </thead>
          <tbody>
            ${runs.map((r, idx) => {
              const rCls = idx === 0 ? ' r1' : idx === 1 ? ' r2' : idx === 2 ? ' r3' : '';
              const proTags = (r.pros || []).map((pr) => {
                const tag = pr.team_tag ? `[${pr.team_tag}] ` : '';
                return `<a href="#/player?id=${DC.esc(pr.account_id)}" class="tag-pill" style="text-decoration:none;font-size:11px;padding:1px 7px;color:#fef08a;border-color:rgba(250,204,21,0.5);background:rgba(180,83,9,0.28)" data-no-i18n>🏆 ${DC.esc(tag + pr.name)}</a>`;
              }).join(' ');
              const dmgStr = r.total_dmg_m > 0 ? `${r.total_dmg_m}M` : '—';
              return `
                <tr>
                  <td><span class="pro-rank-badge${rCls}">#${idx + 1}</span></td>
                  <td><span class="pro-diff-pill${r.difficulty >= 15 ? ' is-high' : ''}">难 ${r.difficulty} ✓</span></td>
                  <td><div class="flex-wrap" style="gap:5px">${proTags}</div></td>
                  <td>${renderHeroMiniAvatars(r.hero_ids)}</td>
                  <td class="tabular text-gold-bright" style="font-weight:800">${r.duration > 0 ? DC.fmtTime(r.duration) : '—'}</td>
                  <td style="white-space:nowrap">${formatBossShort(r.boss)}</td>
                  <td class="tabular text-dim">${dmgStr}</td>
                  <td style="text-align:right;white-space:nowrap">
                    <button type="button" class="btn-ghost btn-xs" data-pro-copy="${DC.esc(r.match_id)}" title="复制录像编号">📋</button>
                    <button type="button" class="btn-gold btn-xs" data-pro-open-run="${DC.esc(r.match_id)}">🔬 战报详情 →</button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderProLeaderboardDOM() {
    if (!proContainer) return;
    const data = DC.proLb;
    const hasData = !!(data && Array.isArray(data.players) && data.players.length > 0);
    const loading = !hasData && (DC.proLbStatus === 'loading' || DC.proLbStatus === 'idle');

    if (loading) {
      proContainer.innerHTML = `
        ${renderLeaderboardModeSwitcher('pro')}
        <div class="theater-frame" style="padding:36px;text-align:center">
          <div class="display-title text-gold-bright" style="font-size:18px">🌟 正在载入 Liquipedia 职业选手实时排名榜…</div>
          <p class="text-dim" style="margin-top:8px">正在从 Cloudflare D1 读取职业选手 .dem 实证通关数据</p>
        </div>
      `;
      if (proContainer && window.DC_I18N && DC.state && DC.state.lang && DC.state.lang !== 'zh') {
        window.DC_I18N.translateDom(proContainer);
      }
      return;
    }

    if (!hasData) {
      const lang = (DC.state && DC.state.lang) || 'zh';
      const errTitle = lang === 'en' ? 'Temporarily unable to load Pro Leaderboard'
        : lang === 'ru' ? 'Не удалось загрузить рейтинг про-игроков'
        : lang === 'es' ? 'No se pudo cargar el ranking de jugadores Pro'
        : lang === 'th' ? 'ไม่สามารถโหลดอันดับผู้เล่นโปรได้ชั่วคราว'
        : '职业选手排行榜暂时连接波动';
      const errSub = lang === 'en' ? 'Cloudflare D1 / CDN had a brief hiccup. Click below to retry — no data was lost.'
        : lang === 'ru' ? 'Кратковременный сбой сети. Нажмите ниже, чтобы повторить загрузку.'
        : lang === 'es' ? 'Hubo una breve interrupción de red. Haz clic abajo para reintentar.'
        : lang === 'th' ? 'การเชื่อมต่อขัดข้องชั่วคราว คลิกด้านล่างเพื่อลองโหลดใหม่อีกครั้ง'
        : '网络或节点刚才出现瞬时波动，数据完全正常，请点击下方按钮重试。';
      const retryLabel = lang === 'en' ? '🔄 Retry Loading Pro Leaderboard'
        : lang === 'ru' ? '🔄 Повторить загрузку'
        : lang === 'es' ? '🔄 Reintentar carga'
        : lang === 'th' ? '🔄 ลองโหลดใหม่อีกครั้ง'
        : '🔄 重新加载职业榜';
      proContainer.innerHTML = `
        ${renderLeaderboardModeSwitcher('pro')}
        <div class="theater-frame" style="padding:36px;text-align:center">
          <div class="display-title text-gold-bright" style="font-size:18px">⚠️ ${DC.esc(errTitle)}</div>
          <p class="text-dim" style="margin-top:8px;margin-bottom:16px">${DC.esc(errSub)}</p>
          <button type="button" class="btn-gold btn-sm" id="pro-error-retry-btn">${DC.esc(retryLabel)}</button>
        </div>
      `;
      const retryBtn = proContainer.querySelector('#pro-error-retry-btn');
      if (retryBtn) {
        retryBtn.addEventListener('click', () => {
          retryBtn.disabled = true;
          DC.loadProLeaderboard(true).then(() => {
            if (DC.state.route === 'pro') renderProLeaderboardDOM();
          });
          renderProLeaderboardDOM();
        });
      }
      if (proContainer && window.DC_I18N && DC.state && DC.state.lang && DC.state.lang !== 'zh') {
        window.DC_I18N.translateDom(proContainer);
      }
      return;
    }

    const players = (data && Array.isArray(data.players)) ? data.players : [];
    const topRuns = (data && Array.isArray(data.top_runs)) ? data.top_runs : [];
    const totalPros = Number((data && data.total_pros) || (DC.proList && DC.proList.length) || 506);
    const activePros = Number((data && data.active_pros) || players.length);
    const verifiedPros = Number((data && data.verified_pros) || players.filter((p) => p.max_win_diff > 0).length);
    const uniqueMatches = Number((data && data.unique_verified_matches) || 0);
    const maxProDiff = Number((data && data.max_pro_diff) || 0);
    const updatedStr = formatProUpdatedAt(data && data.updated_at);

    proContainer.innerHTML = `
      ${renderLeaderboardModeSwitcher('pro')}

      <div class="section-head" style="margin-bottom:12px">
        <div>
          <div class="section-kicker">LIQUIPEDIA PROS & STREAMERS · 职业选手 + 斗鱼 / 虎牙 / Twitch 实证榜</div>
          <h1 class="section-title">🌟 职业选手 & 主播排行榜 · ${DC.fmtNum(verifiedPros)} 位实证上榜</h1>
          <p class="section-sub">覆盖 ${DC.fmtNum(totalPros)} 位 Liquipedia 职业选手与 OB / 斗鱼 / 虎牙 / Twitch 主播，自动解包官方 .dem 与全球总榜数据互通。</p>
        </div>
        <div class="flex-wrap">
          <span class="stat-chip text-gold">🕒 ${DC.esc(updatedStr)}</span>
          <button type="button" class="btn-ghost btn-sm" id="pro-refresh-btn">🔄 刷新排名</button>
          <a href="#/leaderboard" class="btn-ghost btn-sm">🏆 全球总榜</a>
        </div>
      </div>

      <div class="pro-kpi-grid">
        <div class="pro-kpi-card">
          <span class="pro-kpi-label">已收录职业 ID</span>
          <span class="pro-kpi-val tabular">${DC.fmtNum(totalPros)}</span>
          <span class="text-muted" style="font-size:11px">Liquipedia + Valve 职业库</span>
        </div>
        <div class="pro-kpi-card">
          <span class="pro-kpi-label">近期实玩迷乱职业</span>
          <span class="pro-kpi-val tabular">${DC.fmtNum(activePros)}</span>
          <span class="text-muted" style="font-size:11px">持续雷达自动追踪</span>
        </div>
        <div class="pro-kpi-card">
          <span class="pro-kpi-label">.dem 实证上榜职业</span>
          <span class="pro-kpi-val tabular text-emerald">${DC.fmtNum(verifiedPros)}</span>
          <span class="text-muted" style="font-size:11px">已有官方录像通关定级</span>
        </div>
        <div class="pro-kpi-card">
          <span class="pro-kpi-label">职业 .dem 实证对局</span>
          <span class="pro-kpi-val tabular">${DC.fmtNum(uniqueMatches)}</span>
          <span class="text-muted" style="font-size:11px">已全部并入总榜 & 大数据</span>
        </div>
        <div class="pro-kpi-card">
          <span class="pro-kpi-label">职业最高实证难度</span>
          <span class="pro-kpi-val tabular" style="color:#fda4af">${maxProDiff > 0 ? `难 ${maxProDiff} ✓` : '—'}</span>
          <span class="text-muted" style="font-size:11px">官方录像精校核验</span>
        </div>
      </div>

      ${renderProPodium(players)}

      <div class="sub-tabs" style="margin-bottom:14px">
        <button type="button" class="sub-tab${proState.tab === 'players' ? ' is-active' : ''}" data-pro-tab="players">🏅 职业选手排名榜 (${activePros})</button>
        <button type="button" class="sub-tab${proState.tab === 'runs' ? ' is-active' : ''}" data-pro-tab="runs">🎬 职业选手高难实证对局榜 (${topRuns.length})</button>
      </div>

      ${proState.tab === 'players'
        ? renderProPlayersTable(players, activePros)
        : renderProTopRunsTable(topRuns)}
    `;

    bindProEvents();
    if (proContainer && window.DC_I18N && DC.state && DC.state.lang && DC.state.lang !== 'zh') {
      window.DC_I18N.translateDom(proContainer);
    }
  }

  function bindProEvents() {
    if (!proContainer) return;

    const sortSel = proContainer.querySelector('#pro-sort-sel');
    if (sortSel) {
      sortSel.addEventListener('change', () => {
        proState.sort = sortSel.value;
        renderProLeaderboardDOM();
      });
    }
    const verChk = proContainer.querySelector('#pro-verified-chk');
    if (verChk) {
      verChk.addEventListener('change', () => {
        proState.verifiedOnly = verChk.checked;
        renderProLeaderboardDOM();
      });
    }
    const qInp = proContainer.querySelector('#pro-search-inp');
    if (qInp) {
      DC.bindImeInput(qInp, () => {
        const pos = qInp.selectionStart;
        proState.q = qInp.value;
        renderProLeaderboardDOM();
        const nextInp = proContainer.querySelector('#pro-search-inp');
        if (nextInp) {
          nextInp.focus();
          try { nextInp.setSelectionRange(pos !== null ? pos : nextInp.value.length, pos !== null ? pos : nextInp.value.length); } catch { /* ignore */ }
        }
      });
    }
    const refBtn = proContainer.querySelector('#pro-refresh-btn');
    if (refBtn) {
      refBtn.addEventListener('click', () => {
        refBtn.disabled = true;
        refBtn.textContent = '⏳ 刷新中…';
        DC.loadProLeaderboard(true).then(() => renderProLeaderboardDOM());
      });
    }

    proContainer.onclick = (e) => {
      const target = e.target;
      if (!target || !target.closest) return;

      const tabBtn = target.closest('[data-pro-tab]');
      if (tabBtn) {
        proState.tab = tabBtn.getAttribute('data-pro-tab') || 'players';
        renderProLeaderboardDOM();
        return;
      }

      const regBtn = target.closest('[data-pro-reg]');
      if (regBtn) {
        proState.region = regBtn.getAttribute('data-pro-reg') || 'all';
        renderProLeaderboardDOM();
        return;
      }

      const copyBtn = target.closest('[data-pro-copy]');
      if (copyBtn) {
        e.stopPropagation();
        const mid = copyBtn.getAttribute('data-pro-copy') || '';
        if (mid) {
          DC.copyText(mid).then((ok) => {
            DC.toast(ok ? `📋 已复制完整录像编号：${mid}` : `录像编号：${mid}`, ok ? 'success' : 'info');
          });
        }
        return;
      }

      const runBtn = target.closest('[data-pro-open-run]');
      if (runBtn) {
        const mid = runBtn.getAttribute('data-pro-open-run') || '';
        const aid = runBtn.getAttribute('data-pro-aid') || null;
        if (mid) openRunReportById(mid, aid ? Number(aid) : null);
      }
    };
  }

  function renderProLeaderboardView(container, params) {
    injectStyles();
    proContainer = container;
    if (params && params.tab && (params.tab === 'players' || params.tab === 'runs')) {
      proState.tab = params.tab;
    }
    if (params && params.region && ['all', 'cn', 'intl', 'cn_live', 'twitch'].includes(params.region)) {
      proState.region = params.region;
    }
    const hasData = !!(DC.proLb && Array.isArray(DC.proLb.players) && DC.proLb.players.length > 0);
    if (!hasData || DC.proLbStatus === 'idle' || DC.proLbStatus === 'error') {
      DC.loadProLeaderboard(!hasData && DC.proLbStatus === 'error').then(() => {
        if (DC.state.route === 'pro') renderProLeaderboardDOM();
      });
    }
    renderProLeaderboardDOM();
  }

  // Refresh Champions Hall speedrun card when /api/meta arrives
  window.addEventListener('dc:meta-ready', () => {
    if (lbContainer && DC.state.route === 'leaderboard') {
      renderLeaderboardDOM();
    }
  });

  // Refresh Player Profile header badge when /api/sponsors arrives
  window.addEventListener('dc:sponsors-ready', () => {
    if (plContainer && DC.state.route === 'player' && plState.accountId) {
      renderPlayerDOM();
    }
  });

  // Refresh Leaderboard Pro Hall & PRO badges when data/pro_players.json arrives
  window.addEventListener('dc:pros-ready', () => {
    if (lbContainer && DC.state.route === 'leaderboard') {
      renderLeaderboardDOM();
    }
    if (proContainer && DC.state.route === 'pro') {
      renderProLeaderboardDOM();
    }
    if (plContainer && DC.state.route === 'player' && plState.accountId) {
      renderPlayerDOM();
    }
  });

  // Refresh Pro Leaderboard & Global Leaderboard switcher/teaser when /api/pro-leaderboard arrives
  window.addEventListener('dc:pro-lb-ready', () => {
    if (lbContainer && DC.state.route === 'leaderboard') {
      renderLeaderboardDOM();
    }
    if (proContainer && DC.state.route === 'pro') {
      renderProLeaderboardDOM();
    }
  });

  // --------------------------------------------------------------------------
  // Streamer OBS Transparent Corner Overlay (#/overlay/:id) + Modal Generator
  // --------------------------------------------------------------------------
  function getOverlayI18n(lang) {
    const l = ['zh', 'en', 'ru', 'es', 'th'].includes(lang) ? lang : 'zh';
    const map = {
      zh: {
        subFmt: (wr, cnt) => (wr > 0 ? `迷乱实证 · <span class="ov-wr">${wr.toFixed(1)}% 胜率</span>` : `迷乱实证 · ${cnt} 场收录`),
        subPlain: (wr, cnt) => (wr > 0 ? `迷乱实证 · ${wr.toFixed(1)}% 胜率` : `迷乱实证 · ${cnt} 场收录`),
        diffFmt: (d) => (d > 0 ? `🏆 难 ${d} ✓` : '🎮 迷乱冲层'),
        ctaDomainLbl: '📊 迷乱查战绩 / 全球榜',
        ctaDomainVal: 'dota2midway.site',
        ctaSafeLbl: '📊 浏览器直输',
        ctaSafeVal: 'dota2midway(点)site',
        modalTitle: '📺 直播间透明角标 & OBS 实时挂件',
        modalSub: '专为抖音直播伴侣 / OBS / 斗鱼 / 虎牙 / Twitch 设计：无二维码、大字高对比，缩小到手机直播间角落也能一眼看清，冲破新难度自动更新！',
        modeDomain: '🌐 推荐：完整域名版 (dota2midway.site)',
        modeSafe: '🎵 抖音防扫域名版 (dota2midway(点)site)',
        obsTitle: '方式一：OBS / 抖音直播伴侣「浏览器源」（推荐 · 难度自动实时刷新）',
        obsTip: '建议浏览器源尺寸：宽 540 × 高 150，背景自带全透明，每 3 分钟自动同步最新最高通关难度。',
        copyUrl: '📋 复制 OBS 挂件链接',
        dlPng: '⬇️ 下载透明底高清 PNG 角标',
        copied: '✅ 已复制 OBS 透明挂件链接！',
        downloaded: '✅ 已下载 760×210 透明底直播角标 PNG！',
      },
      en: {
        subFmt: (wr, cnt) => (wr > 0 ? `Verified · <span class="ov-wr">${wr.toFixed(1)}% WR</span>` : `Verified · ${cnt} Runs`),
        subPlain: (wr, cnt) => (wr > 0 ? `Verified · ${wr.toFixed(1)}% WR` : `Verified · ${cnt} Runs`),
        diffFmt: (d) => (d > 0 ? `🏆 Diff ${d} ✓` : '🎮 Midway'),
        ctaDomainLbl: '📊 Live Stats & Leaderboard',
        ctaDomainVal: 'dota2midway.site',
        ctaSafeLbl: '📊 Visit in Browser',
        ctaSafeVal: 'dota2midway (dot) site',
        modalTitle: '📺 Streamer OBS Transparent Overlay & Badge',
        modalSub: 'Built for OBS / Twitch / YouTube / Douyin Live: bold high-contrast text, zero QR clutter, auto-updates every 3 minutes when you clear a new difficulty!',
        modeDomain: '🌐 Domain Mode (dota2midway.site)',
        modeSafe: '🎵 Search-Only Safe Mode (dota2midway)',
        obsTitle: 'Option 1: OBS Browser Source (Recommended · Auto-Updates Live)',
        obsTip: 'Recommended OBS size: 540 × 150, transparent background built-in, refreshes every 3 min.',
        copyUrl: '📋 Copy OBS Browser Source URL',
        dlPng: '⬇️ Download Transparent PNG Badge',
        copied: '✅ OBS Overlay URL copied!',
        downloaded: '✅ Downloaded 760×210 transparent PNG badge!',
      },
      ru: {
        subFmt: (wr, cnt) => (wr > 0 ? `Верификация · <span class="ov-wr">${wr.toFixed(1)}% ВР</span>` : `Верификация · ${cnt} игр`),
        subPlain: (wr, cnt) => (wr > 0 ? `Верификация · ${wr.toFixed(1)}% ВР` : `Верификация · ${cnt} игр`),
        diffFmt: (d) => (d > 0 ? `🏆 Сл. ${d} ✓` : '🎮 Midway'),
        ctaDomainLbl: '📊 Статистика и рейтинг',
        ctaDomainVal: 'dota2midway.site',
        ctaSafeLbl: '📊 Статистика · Поиск',
        ctaSafeVal: 'dota2midway',
        modalTitle: '📺 OBS Оверлей для стрима',
        modalSub: 'Прозрачный виджет для OBS / Twitch / YouTube: крупный шрифт, без QR-кодов, автообновление каждые 3 минуты.',
        modeDomain: '🌐 С доменом (dota2midway.site)',
        modeSafe: '🎵 Безопасный (dota2midway)',
        obsTitle: 'Вариант 1: OBS Browser Source (автообновление)',
        obsTip: 'Размер: 540 × 150, прозрачный фон, обновление раз в 3 мин.',
        copyUrl: '📋 Копировать ссылку OBS',
        dlPng: '⬇️ Скачать PNG (прозрачный фон)',
        copied: '✅ Ссылка OBS скопирована!',
        downloaded: '✅ PNG значок скачан!',
      },
      es: {
        subFmt: (wr, cnt) => (wr > 0 ? `Verificado · <span class="ov-wr">${wr.toFixed(1)}% WR</span>` : `Verificado · ${cnt} partidas`),
        subPlain: (wr, cnt) => (wr > 0 ? `Verificado · ${wr.toFixed(1)}% WR` : `Verificado · ${cnt} partidas`),
        diffFmt: (d) => (d > 0 ? `🏆 Dif. ${d} ✓` : '🎮 Midway'),
        ctaDomainLbl: '📊 Stats y Ranking',
        ctaDomainVal: 'dota2midway.site',
        ctaSafeLbl: '📊 Stats y Builds · Buscar',
        ctaSafeVal: 'dota2midway',
        modalTitle: '📺 Overlay Transparente OBS para Stream',
        modalSub: 'Diseñado para OBS / Twitch / YouTube: texto grande sin QR, se actualiza automáticamente cada 3 min.',
        modeDomain: '🌐 Con dominio (dota2midway.site)',
        modeSafe: '🎵 Modo seguro (dota2midway)',
        obsTitle: 'Opción 1: OBS Browser Source (se actualiza solo)',
        obsTip: 'Tamaño recomendado: 540 × 150, fondo transparente, actualiza cada 3 min.',
        copyUrl: '📋 Copiar URL de OBS',
        dlPng: '⬇️ Descargar PNG transparente',
        copied: '✅ ¡URL de OBS copiada!',
        downloaded: '✅ ¡PNG transparente descargado!',
      },
      th: {
        subFmt: (wr, cnt) => (wr > 0 ? `ยืนยันแล้ว · <span class="ov-wr">ชนะ ${wr.toFixed(1)}%</span>` : `ยืนยันแล้ว · ${cnt} เกม`),
        subPlain: (wr, cnt) => (wr > 0 ? `ยืนยันแล้ว · ชนะ ${wr.toFixed(1)}%` : `ยืนยันแล้ว · ${cnt} เกม`),
        diffFmt: (d) => (d > 0 ? `🏆 ระดับ ${d} ✓` : '🎮 Midway'),
        ctaDomainLbl: '📊 เช็คสถิติ / อันดับโลก',
        ctaDomainVal: 'dota2midway.site',
        ctaSafeLbl: '📊 เช็คสถิติ ค้นหา',
        ctaSafeVal: 'dota2midway',
        modalTitle: '📺 วิดเจ็ต OBS โปร่งใสสำหรับสตรีม',
        modalSub: 'ออกแบบสำหรับ OBS / Twitch / YouTube / TikTok: ตัวหนังสือใหญ่ชัด อัปเดตระดับอัตโนมัติทุก 3 นาที',
        modeDomain: '🌐 แสดงโดเมน (dota2midway.site)',
        modeSafe: '🎵 โหมดปลอดภัย (dota2midway)',
        obsTitle: 'วิธีที่ 1: OBS Browser Source (อัปเดตอัตโนมัติ)',
        obsTip: 'ขนาดแนะนำ 540 × 150 พื้นหลังโปร่งใส อัปเดตทุก 3 นาที',
        copyUrl: '📋 คัดลอกลิงก์ OBS',
        dlPng: '⬇️ ดาวน์โหลด PNG พื้นโปร่งใส',
        copied: '✅ คัดลอกลิงก์ OBS แล้ว!',
        downloaded: '✅ ดาวน์โหลด PNG พื้นโปร่งใสแล้ว!',
      },
    };
    return map[l];
  }

  function renderOverlayCardMarkup({ name, avatar, maxDiff, wr, totalCount, mode, lang }) {
    const L = getOverlayI18n(lang);
    const isSafe = mode === 'safe';
    const ctaLbl = isSafe ? L.ctaSafeLbl : L.ctaDomainLbl;
    const ctaVal = isSafe ? L.ctaSafeVal : L.ctaDomainVal;
    return `
      <div class="ov-card">
        <div class="ov-top">
          <div class="ov-left">
            <img class="ov-ava" src="${DC.esc(avatar || 'art/brand/emblem_act2.webp')}" alt="${DC.esc(name)}">
            <div style="min-width:0">
              <div class="ov-name" data-no-i18n>${DC.esc(name)}</div>
              <div class="ov-sub">${L.subFmt(wr, totalCount)}</div>
            </div>
          </div>
          <div class="ov-diff">${DC.esc(L.diffFmt(maxDiff))}</div>
        </div>
        <div class="ov-bot">
          <span class="ov-cta-lbl">${DC.esc(ctaLbl)}</span>
          <span class="ov-cta-val" data-no-i18n>${DC.esc(ctaVal)}</span>
        </div>
      </div>
    `;
  }

  async function downloadStreamOverlayPng({ accountId, name, avatar, maxDiff, wr, totalCount, mode, lang }) {
    const L = getOverlayI18n(lang);
    const isSafe = mode === 'safe';
    const W = 760, H = 210;
    const canvas = document.createElement('canvas');
    canvas.width = W * 2;
    canvas.height = H * 2;
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);

    const [avaImg, emblemImg] = await Promise.all([
      avatar ? loadCardImage(avatar, true) : Promise.resolve(null),
      loadCardImage('art/brand/emblem_act2.webp', false),
    ]);

    // Outer rounded badge with subtle shadow (transparent outside)
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 6;
    drawRoundRect(ctx, 12, 12, 736, 186, 26);
    const bgGrad = ctx.createLinearGradient(12, 12, 748, 198);
    bgGrad.addColorStop(0, 'rgba(24, 13, 38, 0.96)');
    bgGrad.addColorStop(1, 'rgba(10, 6, 20, 0.98)');
    ctx.fillStyle = bgGrad;
    ctx.fill();
    ctx.restore();

    drawRoundRect(ctx, 12, 12, 736, 186, 26);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#f59e0b';
    ctx.stroke();

    // Avatar
    const pic = avaImg || emblemImg;
    if (pic) {
      ctx.save();
      drawRoundRect(ctx, 36, 30, 78, 78, 16);
      ctx.clip();
      ctx.drawImage(pic, 36, 30, 78, 78);
      ctx.restore();
    }
    drawRoundRect(ctx, 36, 30, 78, 78, 16);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#fbbf24';
    ctx.stroke();

    // Name + Winrate
    ctx.font = '900 36px "PingFang SC", "Microsoft YaHei", -apple-system, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'top';
    let dispName = String(name || `ID #${accountId}`);
    while (dispName.length > 3 && ctx.measureText(dispName).width > 315) {
      dispName = dispName.slice(0, -2) + '…';
    }
    ctx.fillText(dispName, 130, 32);

    ctx.font = '800 23px "PingFang SC", "Microsoft YaHei", -apple-system, sans-serif';
    ctx.fillStyle = wr > 0 ? '#34d399' : '#cbd5e1';
    ctx.fillText(L.subPlain(wr, totalCount), 130, 78);

    // Gold Diff Pill
    const diffText = L.diffFmt(maxDiff);
    ctx.font = '900 40px "PingFang SC", "Microsoft YaHei", -apple-system, sans-serif';
    const dw = Math.max(210, Math.ceil(ctx.measureText(diffText).width + 48));
    const dx = 724 - dw;
    drawRoundRect(ctx, dx, 32, dw, 74, 18);
    const pillGrad = ctx.createLinearGradient(dx, 32, dx + dw, 106);
    pillGrad.addColorStop(0, '#fde047');
    pillGrad.addColorStop(0.55, '#f59e0b');
    pillGrad.addColorStop(1, '#d97706');
    ctx.fillStyle = pillGrad;
    ctx.fill();
    ctx.fillStyle = '#1a0e02';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(diffText, dx + dw / 2, 70);

    // Bottom CTA strip
    ctx.textAlign = 'left';
    drawRoundRect(ctx, 36, 124, 688, 56, 14);
    const botGrad = ctx.createLinearGradient(36, 124, 724, 124);
    botGrad.addColorStop(0, 'rgba(251, 191, 36, 0.20)');
    botGrad.addColorStop(1, 'rgba(124, 58, 237, 0.26)');
    ctx.fillStyle = botGrad;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.52)';
    ctx.stroke();

    ctx.font = '900 24px "PingFang SC", "Microsoft YaHei", -apple-system, sans-serif';
    ctx.fillStyle = '#fef08a';
    ctx.fillText(isSafe ? L.ctaSafeLbl : L.ctaDomainLbl, 54, 152);

    ctx.font = '900 32px "PingFang SC", "Microsoft YaHei", -apple-system, sans-serif';
    ctx.fillStyle = '#38bdf8';
    ctx.textAlign = 'right';
    ctx.fillText(isSafe ? L.ctaSafeVal : L.ctaDomainVal, 706, 152);

    const a = document.createElement('a');
    a.download = `midway_overlay_${accountId}_${isSafe ? 'douyin_safe' : 'domain'}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
    DC.toast(L.downloaded, 'success');
  }

  function openStreamOverlayModal() {
    if (!plState.accountId) return;
    const st = computePlayerStats();
    const prof = (plState.profile && plState.profile.profile) || null;
    const pName = prof ? (DC.cleanName(prof.personaname) || `玩家 #${plState.accountId}`) : `玩家 #${plState.accountId}`;
    const avatar = (prof && prof.avatarfull) || 'art/brand/emblem_act2.webp';
    const maxDiff = Math.max(Number(st.maxVerifiedDiff || 0), Number(st.maxAnyVerifiedDiff || 0));
    const wr = st.winRateIncomplete ? 0 : Number(st.wr || 0);
    const totalCount = Number(st.total || st.d1Count || 0);
    const lang = (DC.state && DC.state.lang) || 'zh';
    const L = getOverlayI18n(lang);

    const modal = document.getElementById('match-modal');
    const titleEl = document.getElementById('match-modal-title');
    const bodyEl = document.getElementById('match-modal-body');
    if (!modal || !bodyEl) return;

    let mode = 'domain';
    if (titleEl) titleEl.textContent = L.modalTitle;

    const buildUrl = (m) => {
      const q = [];
      if (m === 'safe') q.push('mode=safe');
      q.push(`lang=${encodeURIComponent(lang || 'zh')}`);
      return `https://dota2midway.site/#/overlay/${plState.accountId}?${q.join('&')}`;
    };

    const renderBody = () => {
      const obsUrl = buildUrl(mode);
      bodyEl.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:16px">
          <p class="text-dim" style="font-size:13px;line-height:1.55">${DC.esc(L.modalSub)}</p>
          <div class="flex-wrap" style="gap:8px">
            <button type="button" class="${mode === 'domain' ? 'btn-gold' : 'btn-ghost'} btn-sm" id="ov-mode-domain">${DC.esc(L.modeDomain)}</button>
            <button type="button" class="${mode === 'safe' ? 'btn-gold' : 'btn-ghost'} btn-sm" id="ov-mode-safe">${DC.esc(L.modeSafe)}</button>
          </div>
          <div style="padding:18px;border-radius:14px;background:repeating-conic-gradient(rgba(255,255,255,0.04) 0% 25%, rgba(0,0,0,0.22) 0% 50%) 50% / 18px 18px;border:1px dashed rgba(251,191,36,0.35);display:flex;justify-content:center">
            ${renderOverlayCardMarkup({ name: pName, avatar, maxDiff, wr, totalCount, mode, lang })}
          </div>
          <div style="padding:14px 16px;border-radius:12px;background:rgba(15,10,28,0.85);border:1px solid var(--border);display:flex;flex-direction:column;gap:10px">
            <div style="font-size:13px;font-weight:800;color:var(--gold-bright)">${DC.esc(L.obsTitle)}</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
              <code style="flex:1;min-width:220px;padding:8px 11px;border-radius:8px;background:rgba(0,0,0,0.45);border:1px solid rgba(56,189,248,0.35);color:#7dd3fc;font-size:12.5px;word-break:break-all" data-no-i18n>${DC.esc(obsUrl)}</code>
              <button type="button" class="btn-gold btn-sm" id="ov-copy-url-btn">${DC.esc(L.copyUrl)}</button>
            </div>
            <div class="text-dim" style="font-size:12px">${DC.esc(L.obsTip)}</div>
          </div>
          <div class="flex-wrap" style="justify-content:flex-end;gap:10px">
            <button type="button" class="btn-ghost btn-sm" id="ov-dl-png-btn" style="border-color:rgba(52,211,153,0.5);color:#6ee7b7">${DC.esc(L.dlPng)}</button>
          </div>
        </div>
      `;
      bodyEl.querySelector('#ov-mode-domain')?.addEventListener('click', () => { mode = 'domain'; renderBody(); });
      bodyEl.querySelector('#ov-mode-safe')?.addEventListener('click', () => { mode = 'safe'; renderBody(); });
      bodyEl.querySelector('#ov-copy-url-btn')?.addEventListener('click', () => {
        DC.copyText(obsUrl).then((ok) => DC.toast(ok ? L.copied : obsUrl, ok ? 'success' : 'info'));
      });
      bodyEl.querySelector('#ov-dl-png-btn')?.addEventListener('click', () => {
        downloadStreamOverlayPng({ accountId: plState.accountId, name: pName, avatar, maxDiff, wr, totalCount, mode, lang });
      });
    };

    renderBody();
    if (DC.closeModals) DC.closeModals('match-modal');
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  let overlayTimer = null;
  function renderOverlayView(container, params) {
    injectStyles();
    if (overlayTimer) {
      clearInterval(overlayTimer);
      overlayTimer = null;
    }
    const rawId = (params && (params.id || params.arg)) || '';
    const aid = parseSteamAccountId(rawId);
    const mode = params && params.mode === 'safe' ? 'safe' : 'domain';
    const lang = (params && params.lang) || (DC.state && DC.state.lang) || 'zh';

    if (!aid) {
      container.innerHTML = renderOverlayCardMarkup({
        name: 'dota2midway.site',
        avatar: 'art/brand/emblem_act2.webp',
        maxDiff: 46,
        wr: 0,
        totalCount: 26650,
        mode,
        lang,
      });
      return;
    }

    const fetchAndDraw = async (bustCache = false) => {
      if (DC.state.route !== 'overlay') {
        if (overlayTimer) { clearInterval(overlayTimer); overlayTimer = null; }
        return;
      }
      if (bustCache) {
        DC.invalidateApiCache(`/api/player/${aid}/sync-status`);
        DC.invalidateApiCache(`/api/player/${aid}/runs`);
      }
      const [steamRes, syncRes, runsRes] = await Promise.all([
        DC.apiGet(`/api/steam-profile/${aid}`, 8000).catch(() => null),
        DC.apiGet(`/api/player/${aid}/sync-status`, 8000).catch(() => null),
        DC.apiGet(`/api/player/${aid}/runs`, 10000).catch(() => null),
      ]);
      if (DC.state.route !== 'overlay') return;

      const runs = (runsRes && Array.isArray(runsRes.runs)) ? runsRes.runs : [];
      const tracked = (runsRes && runsRes.tracked_stats) || null;
      const winRuns = runs.filter((r) => r && (r.radiantWin === true || r.radiantWin === 1 || r.radiant_win === true || r.radiant_win === 1));
      const maxWinFromRuns = winRuns.reduce((m, r) => Math.max(m, Number(r.difficulty || 0)), 0);
      const maxDiff = Math.max(Number((syncRes && syncRes.d1_max_diff) || 0), maxWinFromRuns);

      let wr = 0;
      let totalCount = Number((syncRes && syncRes.d1_verified_count) || runs.length || 0);
      if (tracked && Number(tracked.total_games || 0) > 0) {
        const tg = Number(tracked.total_games);
        const tw = Number(tracked.wins || 0);
        // Avoid misleading 100% if tracked_stats only captured win-only rows without loss coverage
        if (tg > tw) {
          wr = (tw / tg) * 100;
        }
        totalCount = Math.max(totalCount, tg);
      }

      const proEntry = DC.getPro && DC.getPro(aid);
      const name = (steamRes && steamRes.personaname && DC.cleanName(steamRes.personaname))
        || (proEntry && proEntry.name)
        || `ID #${aid}`;
      const avatar = (steamRes && steamRes.avatarfull) || 'art/brand/emblem_act2.webp';

      container.innerHTML = renderOverlayCardMarkup({
        name,
        avatar,
        maxDiff,
        wr,
        totalCount,
        mode,
        lang,
      });
    };

    container.innerHTML = renderOverlayCardMarkup({
      name: `ID #${aid}`,
      avatar: 'art/brand/emblem_act2.webp',
      maxDiff: 0,
      wr: 0,
      totalCount: 0,
      mode,
      lang,
    });
    fetchAndDraw(false);
    overlayTimer = setInterval(() => fetchAndDraw(true), 180000);
  }

  // --------------------------------------------------------------------------
  // Register Views & Expose Shared Helpers on window.DC
  // --------------------------------------------------------------------------
  if (window.DC) {
    DC.resolveNumericItemKey = resolveNumericItemKey;
    DC.openRunReport = openRunReport;
    DC.openRunReportById = openRunReportById;
    DC.openReplayBuildModal = openReplayBuildModal;
    DC.openPlayerShareCardModal = openPlayerShareCardModal;
    DC.openStreamOverlayModal = openStreamOverlayModal;
    DC.registerView('leaderboard', renderLeaderboardView);
    DC.registerView('pro', renderProLeaderboardView);
    DC.registerView('player', renderPlayerView);
    DC.registerView('overlay', renderOverlayView);
  }
})();
