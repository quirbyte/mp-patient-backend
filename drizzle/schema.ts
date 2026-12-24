import { pgTable, pgSchema, index, foreignKey, unique, bigint, integer, check, timestamp, text, varchar, smallint, boolean, uuid, uniqueIndex, date, numeric } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const patho = pgSchema("patho");


export const authUserUserPermissionsInPatho = patho.table("auth_user_user_permissions", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint({ mode: "number" }).primaryKey().generatedByDefaultAsIdentity({ name: "patho.auth_user_user_permissions_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	userId: integer("user_id").notNull(),
	permissionId: integer("permission_id").notNull(),
}, (table) => [
	index("auth_user_user_permissions_permission_id_1fbb5f2c").using("btree", table.permissionId.asc().nullsLast().op("int4_ops")),
	index("auth_user_user_permissions_user_id_a95ead1b").using("btree", table.userId.asc().nullsLast().op("int4_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [authUserInPatho.id],
			name: "auth_user_user_permissions_user_id_a95ead1b_fk_auth_user_id"
		}),
	foreignKey({
			columns: [table.permissionId],
			foreignColumns: [authPermissionInPatho.id],
			name: "auth_user_user_permi_permission_id_1fbb5f2c_fk_auth_perm"
		}),
	unique("auth_user_user_permissions_user_id_permission_id_14a6b632_uniq").on(table.userId, table.permissionId),
]);

export const djangoAdminLogInPatho = patho.table("django_admin_log", {
	id: integer().primaryKey().generatedByDefaultAsIdentity({ name: "patho.django_admin_log_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	actionTime: timestamp("action_time", { withTimezone: true, mode: 'string' }).notNull(),
	objectId: text("object_id"),
	objectRepr: varchar("object_repr", { length: 200 }).notNull(),
	actionFlag: smallint("action_flag").notNull(),
	changeMessage: text("change_message").notNull(),
	contentTypeId: integer("content_type_id"),
	userId: integer("user_id").notNull(),
}, (table) => [
	index("django_admin_log_content_type_id_c4bce8eb").using("btree", table.contentTypeId.asc().nullsLast().op("int4_ops")),
	index("django_admin_log_user_id_c564eba6").using("btree", table.userId.asc().nullsLast().op("int4_ops")),
	foreignKey({
			columns: [table.contentTypeId],
			foreignColumns: [djangoContentTypeInPatho.id],
			name: "django_admin_log_content_type_id_c4bce8eb_fk_django_co"
		}),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [authUserInPatho.id],
			name: "django_admin_log_user_id_c564eba6_fk_auth_user_id"
		}),
	check("django_admin_log_action_flag_check", sql`action_flag >= 0`),
]);

export const djangoMigrationsInPatho = patho.table("django_migrations", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint({ mode: "number" }).primaryKey().generatedByDefaultAsIdentity({ name: "patho.django_migrations_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	app: varchar({ length: 255 }).notNull(),
	name: varchar({ length: 255 }).notNull(),
	applied: timestamp({ withTimezone: true, mode: 'string' }).notNull(),
});

export const djangoContentTypeInPatho = patho.table("django_content_type", {
	id: integer().primaryKey().generatedByDefaultAsIdentity({ name: "patho.django_content_type_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	appLabel: varchar("app_label", { length: 100 }).notNull(),
	model: varchar({ length: 100 }).notNull(),
}, (table) => [
	unique("django_content_type_app_label_model_76bd3d3b_uniq").on(table.model, table.appLabel),
]);

export const authPermissionInPatho = patho.table("auth_permission", {
	id: integer().primaryKey().generatedByDefaultAsIdentity({ name: "patho.auth_permission_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	name: varchar({ length: 255 }).notNull(),
	contentTypeId: integer("content_type_id").notNull(),
	codename: varchar({ length: 100 }).notNull(),
}, (table) => [
	index("auth_permission_content_type_id_2f476e4b").using("btree", table.contentTypeId.asc().nullsLast().op("int4_ops")),
	foreignKey({
			columns: [table.contentTypeId],
			foreignColumns: [djangoContentTypeInPatho.id],
			name: "auth_permission_content_type_id_2f476e4b_fk_django_co"
		}),
	unique("auth_permission_content_type_id_codename_01ab375a_uniq").on(table.contentTypeId, table.codename),
]);

export const authGroupInPatho = patho.table("auth_group", {
	id: integer().primaryKey().generatedByDefaultAsIdentity({ name: "patho.auth_group_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	name: varchar({ length: 150 }).notNull(),
}, (table) => [
	index("auth_group_name_a6ea08ec_like").using("btree", table.name.asc().nullsLast().op("varchar_pattern_ops")),
	unique("auth_group_name_key").on(table.name),
]);

export const authGroupPermissionsInPatho = patho.table("auth_group_permissions", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint({ mode: "number" }).primaryKey().generatedByDefaultAsIdentity({ name: "patho.auth_group_permissions_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	groupId: integer("group_id").notNull(),
	permissionId: integer("permission_id").notNull(),
}, (table) => [
	index("auth_group_permissions_group_id_b120cbf9").using("btree", table.groupId.asc().nullsLast().op("int4_ops")),
	index("auth_group_permissions_permission_id_84c5c92e").using("btree", table.permissionId.asc().nullsLast().op("int4_ops")),
	foreignKey({
			columns: [table.groupId],
			foreignColumns: [authGroupInPatho.id],
			name: "auth_group_permissions_group_id_b120cbf9_fk_auth_group_id"
		}),
	foreignKey({
			columns: [table.permissionId],
			foreignColumns: [authPermissionInPatho.id],
			name: "auth_group_permissio_permission_id_84c5c92e_fk_auth_perm"
		}),
	unique("auth_group_permissions_group_id_permission_id_0cd325b0_uniq").on(table.permissionId, table.groupId),
]);

export const authUserGroupsInPatho = patho.table("auth_user_groups", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint({ mode: "number" }).primaryKey().generatedByDefaultAsIdentity({ name: "patho.auth_user_groups_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	userId: integer("user_id").notNull(),
	groupId: integer("group_id").notNull(),
}, (table) => [
	index("auth_user_groups_group_id_97559544").using("btree", table.groupId.asc().nullsLast().op("int4_ops")),
	index("auth_user_groups_user_id_6a12ed8b").using("btree", table.userId.asc().nullsLast().op("int4_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [authUserInPatho.id],
			name: "auth_user_groups_user_id_6a12ed8b_fk_auth_user_id"
		}),
	foreignKey({
			columns: [table.groupId],
			foreignColumns: [authGroupInPatho.id],
			name: "auth_user_groups_group_id_97559544_fk_auth_group_id"
		}),
	unique("auth_user_groups_user_id_group_id_94350c0c_uniq").on(table.userId, table.groupId),
]);

export const authUserInPatho = patho.table("auth_user", {
	id: integer().primaryKey().generatedByDefaultAsIdentity({ name: "patho.auth_user_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	password: varchar({ length: 128 }).notNull(),
	lastLogin: timestamp("last_login", { withTimezone: true, mode: 'string' }),
	isSuperuser: boolean("is_superuser").notNull(),
	username: varchar({ length: 150 }).notNull(),
	firstName: varchar("first_name", { length: 150 }).notNull(),
	lastName: varchar("last_name", { length: 150 }).notNull(),
	email: varchar({ length: 254 }).notNull(),
	isStaff: boolean("is_staff").notNull(),
	isActive: boolean("is_active").notNull(),
	dateJoined: timestamp("date_joined", { withTimezone: true, mode: 'string' }).notNull(),
}, (table) => [
	index("auth_user_username_6821ab7c_like").using("btree", table.username.asc().nullsLast().op("varchar_pattern_ops")),
	unique("auth_user_username_key").on(table.username),
]);

export const djangoSessionInPatho = patho.table("django_session", {
	sessionKey: varchar("session_key", { length: 40 }).primaryKey().notNull(),
	sessionData: text("session_data").notNull(),
	expireDate: timestamp("expire_date", { withTimezone: true, mode: 'string' }).notNull(),
}, (table) => [
	index("django_session_expire_date_a5c62663").using("btree", table.expireDate.asc().nullsLast().op("timestamptz_ops")),
	index("django_session_session_key_c0390e0f_like").using("btree", table.sessionKey.asc().nullsLast().op("varchar_pattern_ops")),
]);

export const testCategoriesInPatho = patho.table("test_categories", {
	id: uuid().primaryKey().notNull(),
	name: varchar({ length: 120 }).notNull(),
	description: text(),
	isActive: boolean("is_active").default(true).notNull(),
}, (table) => [
	index("test_categories_name_65921733_like").using("btree", table.name.asc().nullsLast().op("varchar_pattern_ops")),
	unique("test_categories_name_key").on(table.name),
]);

export const testsInPatho = patho.table("tests", {
	id: uuid().primaryKey().notNull(),
	code: varchar({ length: 60 }).notNull(),
	name: varchar({ length: 180 }).notNull(),
	description: text(),
	defaultSampleType: varchar("default_sample_type", { length: 100 }),
	preparationInstructions: text("preparation_instructions"),
	isActive: boolean("is_active").default(true).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).default(sql`statement_timestamp()`).notNull(),
	categoryId: uuid("category_id"),
}, (table) => [
	index("idx_test_category_active").using("btree", table.categoryId.asc().nullsLast().op("uuid_ops"), table.isActive.asc().nullsLast().op("bool_ops")),
	index("tests_code_d24e12cb_like").using("btree", table.code.asc().nullsLast().op("varchar_pattern_ops")),
	foreignKey({
			columns: [table.categoryId],
			foreignColumns: [testCategoriesInPatho.id],
			name: "tests_category_id_cc200afa_fk_test_categories_id"
		}),
	unique("tests_code_key").on(table.code),
]);

export const laboratoriesInPatho = patho.table("laboratories", {
	id: uuid().primaryKey().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).default(sql`statement_timestamp()`).notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).default(sql`statement_timestamp()`).notNull(),
	name: varchar({ length: 180 }).notNull(),
	registrationNumber: varchar("registration_number", { length: 100 }),
	email: varchar({ length: 254 }),
	phone: varchar({ length: 25 }).notNull(),
	addressLine1: varchar("address_line_1", { length: 200 }).notNull(),
	addressLine2: varchar("address_line_2", { length: 200 }),
	landmark: varchar({ length: 150 }),
	city: varchar({ length: 100 }).notNull(),
	state: varchar({ length: 100 }).notNull(),
	postalCode: varchar("postal_code", { length: 15 }).notNull(),
	verificationStatus: varchar("verification_status", { length: 20 }).notNull(),
	isActive: boolean("is_active").notNull(),
}, (table) => [
	index("idx_lab_city_state").using("btree", table.city.asc().nullsLast().op("text_ops"), table.state.asc().nullsLast().op("text_ops")),
	uniqueIndex("uq_lab_reg_number").using("btree", table.registrationNumber.asc().nullsLast().op("text_ops")).where(sql`(registration_number IS NOT NULL)`),
]);

export const laboratoryStaffInPatho = patho.table("laboratory_staff", {
	id: uuid().primaryKey().notNull(),
	fullName: varchar("full_name", { length: 160 }).notNull(),
	phone: varchar({ length: 25 }).notNull(),
	role: varchar({ length: 30 }).notNull(),
	isActive: boolean("is_active").notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).notNull(),
	laboratoryId: uuid("laboratory_id").notNull(),
	userId: integer("user_id").notNull(),
}, (table) => [
	index("idx_staff_lab_role").using("btree", table.laboratoryId.asc().nullsLast().op("text_ops"), table.role.asc().nullsLast().op("uuid_ops"), table.isActive.asc().nullsLast().op("uuid_ops")),
	index("laboratory_staff_laboratory_id_7e2f3d2c").using("btree", table.laboratoryId.asc().nullsLast().op("uuid_ops")),
	index("laboratory_staff_user_id_63f913ab").using("btree", table.userId.asc().nullsLast().op("int4_ops")),
	foreignKey({
			columns: [table.laboratoryId],
			foreignColumns: [laboratoriesInPatho.id],
			name: "laboratory_staff_laboratory_id_7e2f3d2c_fk_laboratories_id"
		}),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [authUserInPatho.id],
			name: "laboratory_staff_user_id_63f913ab_fk_auth_user_id"
		}),
	unique("uq_staff_lab_user").on(table.userId, table.laboratoryId),
]);

export const patientInPatho = patho.table("patient", {
	id: uuid().primaryKey().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).default(sql`statement_timestamp()`).notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).default(sql`statement_timestamp()`).notNull(),
	authSubject: varchar("auth_subject", { length: 254 }).notNull(),
	fullName: varchar("full_name", { length: 160 }).notNull(),
	email: varchar({ length: 254 }),
	phone: varchar({ length: 25 }).notNull(),
	dob: date(),
	isActive: boolean("is_active").default(true).notNull(),
}, (table) => [
	index("idx_patient_phone").using("btree", table.phone.asc().nullsLast().op("text_ops")),
	index("patient_auth_subject_5c5dcdf5_like").using("btree", table.authSubject.asc().nullsLast().op("varchar_pattern_ops")),
	uniqueIndex("uq_patient_email_ci").using("btree", sql`lower((email)::text)`).where(sql`(email IS NOT NULL)`),
	unique("patient_auth_subject_key").on(table.authSubject),
]);

export const patientAddressesInPatho = patho.table("patient_addresses", {
	id: uuid().primaryKey().notNull(),
	label: varchar({ length: 50 }),
	addressLine1: varchar("address_line_1", { length: 200 }).notNull(),
	addressLine2: varchar("address_line_2", { length: 200 }),
	landmark: varchar({ length: 150 }),
	city: varchar({ length: 100 }).notNull(),
	state: varchar({ length: 100 }).notNull(),
	postalCode: varchar("postal_code", { length: 15 }).notNull(),
	isDefault: boolean("is_default").default(false).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).default(sql`statement_timestamp()`).notNull(),
	patientId: uuid("patient_id").notNull(),
}, (table) => [
	index("idx_addr_patient").using("btree", table.patientId.asc().nullsLast().op("uuid_ops")),
	uniqueIndex("uq_patient_default_addr").using("btree", table.patientId.asc().nullsLast().op("uuid_ops")).where(sql`is_default`),
	foreignKey({
			columns: [table.patientId],
			foreignColumns: [patientInPatho.id],
			name: "patient_addresses_patient_id_65f2b52b_fk_patient_id"
		}),
]);

export const labTestOfferingsInPatho = patho.table("lab_test_offerings", {
	id: uuid().primaryKey().notNull(),
	price: numeric({ precision: 10, scale:  2 }).notNull(),
	currency: varchar({ length: 3 }).default('INR').notNull(),
	sampleType: varchar("sample_type", { length: 100 }),
	preparationInstructions: text("preparation_instructions"),
	isAvailable: boolean("is_available").default(true).notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).default(sql`statement_timestamp()`).notNull(),
	laboratoryId: uuid("laboratory_id").notNull(),
	testId: uuid("test_id").notNull(),
}, (table) => [
	index("idx_offer_lab_avail").using("btree", table.laboratoryId.asc().nullsLast().op("uuid_ops"), table.isAvailable.asc().nullsLast().op("uuid_ops")),
	index("idx_offer_test").using("btree", table.testId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.laboratoryId],
			foreignColumns: [laboratoriesInPatho.id],
			name: "lab_test_offerings_laboratory_id_26acbd6a_fk_laboratories_id"
		}),
	foreignKey({
			columns: [table.testId],
			foreignColumns: [testsInPatho.id],
			name: "lab_test_offerings_test_id_7185edcb_fk_tests_id"
		}),
	unique("uq_lab_test_offering").on(table.testId, table.laboratoryId),
	check("ck_offering_price_nonneg", sql`price >= (0)::numeric`),
]);

export const samplesInPatho = patho.table("samples", {
	id: uuid().primaryKey().notNull(),
	sampleCode: varchar("sample_code", { length: 100 }).notNull(),
	sampleType: varchar("sample_type", { length: 100 }).notNull(),
	status: varchar({ length: 20 }).default('expected').notNull(),
	collectedAt: timestamp("collected_at", { withTimezone: true, mode: 'string' }),
	receivedAt: timestamp("received_at", { withTimezone: true, mode: 'string' }),
	notes: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).default(sql`statement_timestamp()`).notNull(),
	bookingId: uuid("booking_id").notNull(),
	collectedByStaffId: uuid("collected_by_staff_id"),
	receivedByStaffId: uuid("received_by_staff_id"),
}, (table) => [
	index("idx_samples_booking").using("btree", table.bookingId.asc().nullsLast().op("uuid_ops")),
	index("idx_samples_status").using("btree", table.status.asc().nullsLast().op("text_ops")),
	index("samples_sample_code_05bf5614_like").using("btree", table.sampleCode.asc().nullsLast().op("varchar_pattern_ops")),
	foreignKey({
			columns: [table.bookingId],
			foreignColumns: [bookingsInPatho.id],
			name: "samples_booking_id_f4c8f7b1_fk_bookings_id"
		}),
	foreignKey({
			columns: [table.collectedByStaffId],
			foreignColumns: [laboratoryStaffInPatho.id],
			name: "samples_collected_by_staff_id_b8eb4057_fk_laboratory_staff_id"
		}),
	foreignKey({
			columns: [table.receivedByStaffId],
			foreignColumns: [laboratoryStaffInPatho.id],
			name: "samples_received_by_staff_id_74cb30a7_fk_laboratory_staff_id"
		}),
	unique("samples_sample_code_key").on(table.sampleCode),
	check("ck_sample_status", sql`(status)::text = ANY ((ARRAY['pending_payment'::character varying, 'confirmed'::character varying, 'accepted'::character varying, 'technician_assigned'::character varying, 'collection_in_progress'::character varying, 'sample_collected'::character varying, 'sample_received'::character varying, 'processing'::character varying, 'completed'::character varying, 'report_ready'::character varying, 'cancelled'::character varying, 'rejected'::character varying, 'recollection_required'::character varying])::text[])`),
]);

export const appointmentSlotsInPatho = patho.table("appointment_slots", {
	id: uuid().primaryKey().notNull(),
	serviceType: varchar("service_type", { length: 25 }).notNull(),
	startsAt: timestamp("starts_at", { withTimezone: true, mode: 'string' }).notNull(),
	endsAt: timestamp("ends_at", { withTimezone: true, mode: 'string' }).notNull(),
	capacity: integer().notNull(),
	isOpen: boolean("is_open").default(true).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).default(sql`statement_timestamp()`).notNull(),
	laboratoryId: uuid("laboratory_id").notNull(),
}, (table) => [
	index("idx_slot_search").using("btree", table.laboratoryId.asc().nullsLast().op("text_ops"), table.serviceType.asc().nullsLast().op("text_ops"), table.startsAt.asc().nullsLast().op("text_ops"), table.isOpen.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.laboratoryId],
			foreignColumns: [laboratoriesInPatho.id],
			name: "appointment_slots_laboratory_id_4165e5e8_fk_laboratories_id"
		}),
	unique("uq_lab_service_slot").on(table.startsAt, table.serviceType, table.laboratoryId),
	check("appointment_slots_capacity_check", sql`capacity >= 0`),
	check("ck_slot_capacity_slot", sql`capacity > 0`),
	check("ck_slot_time_order", sql`ends_at > starts_at`),
]);

export const bookingsInPatho = patho.table("bookings", {
	id: uuid().primaryKey().notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).default(sql`statement_timestamp()`).notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).default(sql`statement_timestamp()`).notNull(),
	serviceType: varchar("service_type", { length: 25 }).notNull(),
	collectionAddressLine1: varchar("collection_address_line_1", { length: 200 }),
	collectionAddressLine2: varchar("collection_address_line_2", { length: 200 }),
	collectionCity: varchar("collection_city", { length: 200 }),
	collectionState: varchar("collection_state", { length: 15 }),
	collectionPostalCode: varchar("collection_postal_code", { length: 15 }),
	status: varchar({ length: 30 }).default('pending_payment').notNull(),
	totalAmount: numeric("total_amount", { precision: 10, scale:  2 }).notNull(),
	currency: varchar({ length: 3 }).default('INR').notNull(),
	patientNotes: text("patient_notes"),
	appointmentSlotId: uuid("appointment_slot_id").notNull(),
	laboratoryId: uuid("laboratory_id").notNull(),
	patientId: uuid("patient_id").notNull(),
	patientAddressId: uuid("patient_address_id"),
}, (table) => [
	index("idx_booking_lab_status").using("btree", table.laboratoryId.asc().nullsLast().op("uuid_ops"), table.status.asc().nullsLast().op("timestamptz_ops"), table.createdAt.desc().nullsFirst().op("text_ops")),
	index("idx_booking_patient").using("btree", table.patientId.asc().nullsLast().op("uuid_ops"), table.createdAt.desc().nullsFirst().op("timestamptz_ops")),
	index("idx_booking_slot").using("btree", table.appointmentSlotId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.appointmentSlotId],
			foreignColumns: [appointmentSlotsInPatho.id],
			name: "bookings_appointment_slot_id_e3ca77e1_fk_appointment_slots_id"
		}),
	foreignKey({
			columns: [table.laboratoryId],
			foreignColumns: [laboratoriesInPatho.id],
			name: "bookings_laboratory_id_07342803_fk_laboratories_id"
		}),
	foreignKey({
			columns: [table.patientId],
			foreignColumns: [patientInPatho.id],
			name: "bookings_patient_id_fad7a9f2_fk_patient_id"
		}),
	foreignKey({
			columns: [table.patientAddressId],
			foreignColumns: [patientAddressesInPatho.id],
			name: "bookings_patient_address_id_b98fd6fa_fk_patient_addresses_id"
		}),
	check("ck_booking_amount_nonneg", sql`total_amount >= (0)::numeric`),
	check("ck_booking_home_address", sql`(NOT ((service_type)::text = 'home_collection'::text)) OR (collection_address_line_1 IS NOT NULL)`),
	check("ck_booking_status", sql`(status)::text = ANY ((ARRAY['pending_payment'::character varying, 'confirmed'::character varying, 'accepted'::character varying, 'technician_assigned'::character varying, 'collection_in_progress'::character varying, 'sample_collected'::character varying, 'sample_received'::character varying, 'processing'::character varying, 'completed'::character varying, 'report_ready'::character varying, 'cancelled'::character varying, 'rejected'::character varying, 'recollection_required'::character varying])::text[])`),
]);

export const bookingTestsInPatho = patho.table("booking_tests", {
	id: uuid().primaryKey().notNull(),
	testCodeSnapshot: varchar("test_code_snapshot", { length: 60 }).notNull(),
	testNameSnapshot: varchar("test_name_snapshot", { length: 180 }).notNull(),
	unitPrice: numeric("unit_price", { precision: 10, scale:  2 }).notNull(),
	quantity: integer().default(1).notNull(),
	lineTotal: numeric("line_total", { precision: 10, scale:  2 }).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).default(sql`statement_timestamp()`).notNull(),
	bookingId: uuid("booking_id").notNull(),
	labTestOfferingId: uuid("lab_test_offering_id").notNull(),
}, (table) => [
	index("idx_booking_tests_booking").using("btree", table.bookingId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.bookingId],
			foreignColumns: [bookingsInPatho.id],
			name: "booking_tests_booking_id_47602426_fk_bookings_id"
		}),
	foreignKey({
			columns: [table.labTestOfferingId],
			foreignColumns: [labTestOfferingsInPatho.id],
			name: "booking_tests_lab_test_offering_id_b61a5c35_fk_lab_test_"
		}),
	check("booking_tests_quantity_check", sql`quantity >= 0`),
	check("ck_bt_unit_price_nonneg", sql`unit_price >= (0)::numeric`),
	check("ck_bt_quantity_positive", sql`quantity > 0`),
	check("ck_bt_line_total_nonneg", sql`line_total >= (0)::numeric`),
]);

export const sampleTestLinkInPatho = patho.table("sample_test_link", {
	id: uuid().primaryKey().notNull(),
	bookingTestId: uuid("booking_test_id").notNull(),
	sampleId: uuid("sample_id").notNull(),
}, (table) => [
	foreignKey({
			columns: [table.bookingTestId],
			foreignColumns: [bookingTestsInPatho.id],
			name: "sample_test_link_booking_test_id_4cd02480_fk_booking_tests_id"
		}),
	foreignKey({
			columns: [table.sampleId],
			foreignColumns: [samplesInPatho.id],
			name: "sample_test_link_sample_id_4f8e6f7e_fk_samples_id"
		}),
	unique("uq_sample_booking_test").on(table.sampleId, table.bookingTestId),
]);

export const technicianAssignmentsInPatho = patho.table("technician_assignments", {
	id: uuid().primaryKey().notNull(),
	status: varchar({ length: 20 }).default('assigned').notNull(),
	expectedAt: timestamp("expected_at", { withTimezone: true, mode: 'string' }).default(sql`statement_timestamp()`).notNull(),
	assignedAt: timestamp("assigned_at", { withTimezone: true, mode: 'string' }).default(sql`statement_timestamp()`).notNull(),
	completedAt: timestamp("completed_at", { withTimezone: true, mode: 'string' }).default(sql`statement_timestamp()`),
	assignmentByStaffId: uuid("assignment_by_staff_id"),
	bookingId: uuid("booking_id").notNull(),
	technicianStaffId: uuid("technician_staff_id").notNull(),
}, (table) => [
	index("idx_assign_booking").using("btree", table.bookingId.asc().nullsLast().op("uuid_ops"), table.assignedAt.desc().nullsFirst().op("timestamptz_ops")),
	index("idx_assign_tech_status").using("btree", table.technicianStaffId.asc().nullsLast().op("uuid_ops"), table.status.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.assignmentByStaffId],
			foreignColumns: [laboratoryStaffInPatho.id],
			name: "technician_assignmen_assignment_by_staff__5a6ed217_fk_laborator"
		}),
	foreignKey({
			columns: [table.bookingId],
			foreignColumns: [bookingsInPatho.id],
			name: "technician_assignments_booking_id_b38ad8f8_fk_bookings_id"
		}),
	foreignKey({
			columns: [table.technicianStaffId],
			foreignColumns: [laboratoryStaffInPatho.id],
			name: "technician_assignmen_technician_staff_id_45f1e873_fk_laborator"
		}),
	check("ck_assignment_status", sql`(status)::text = ANY ((ARRAY['pending_payment'::character varying, 'confirmed'::character varying, 'accepted'::character varying, 'technician_assigned'::character varying, 'collection_in_progress'::character varying, 'sample_collected'::character varying, 'sample_received'::character varying, 'processing'::character varying, 'completed'::character varying, 'report_ready'::character varying, 'cancelled'::character varying, 'rejected'::character varying, 'recollection_required'::character varying])::text[])`),
]);

export const reportsInPatho = patho.table("reports", {
	id: uuid().primaryKey().notNull(),
	repotNumber: varchar("repot_number", { length: 100 }).notNull(),
	version: integer().default(1).notNull(),
	storageObjectKey: text("storage_object_key").notNull(),
	status: varchar({ length: 20 }).default('draft').notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).default(sql`statement_timestamp()`).notNull(),
	publishedAt: timestamp("published_at", { withTimezone: true, mode: 'string' }),
	bookingId: uuid("booking_id").notNull(),
	reviewedByStaffId: uuid("reviewed_by_staff_id"),
	uploadedByStaffId: uuid("uploaded_by_staff_id"),
}, (table) => [
	index("idx_reports_booking_status").using("btree", table.bookingId.asc().nullsLast().op("text_ops"), table.status.asc().nullsLast().op("uuid_ops")),
	index("reports_repot_number_61c63606_like").using("btree", table.repotNumber.asc().nullsLast().op("varchar_pattern_ops")),
	foreignKey({
			columns: [table.bookingId],
			foreignColumns: [bookingsInPatho.id],
			name: "reports_booking_id_8ae91561_fk_bookings_id"
		}),
	foreignKey({
			columns: [table.reviewedByStaffId],
			foreignColumns: [laboratoryStaffInPatho.id],
			name: "reports_reviewed_by_staff_id_b3dd50c8_fk_laboratory_staff_id"
		}),
	foreignKey({
			columns: [table.uploadedByStaffId],
			foreignColumns: [laboratoryStaffInPatho.id],
			name: "reports_uploaded_by_staff_id_8dd24457_fk_laboratory_staff_id"
		}),
	unique("reports_repot_number_key").on(table.repotNumber),
	unique("uq_report_booking_version").on(table.version, table.bookingId),
	check("reports_version_check", sql`version >= 0`),
	check("ck_report_version_positive", sql`version > 0`),
	check("ck_report_status", sql`(status)::text = ANY ((ARRAY['draft'::character varying, 'under_review'::character varying, 'published'::character varying, 'withdrawn'::character varying])::text[])`),
]);
