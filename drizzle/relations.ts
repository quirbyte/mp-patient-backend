import { relations } from "drizzle-orm/relations";
import { authUserInPatho, authUserUserPermissionsInPatho, authPermissionInPatho, djangoContentTypeInPatho, djangoAdminLogInPatho, authGroupInPatho, authGroupPermissionsInPatho, authUserGroupsInPatho, testCategoriesInPatho, testsInPatho, laboratoriesInPatho, laboratoryStaffInPatho, patientInPatho, patientAddressesInPatho, labTestOfferingsInPatho, bookingsInPatho, samplesInPatho, appointmentSlotsInPatho, bookingTestsInPatho, sampleTestLinkInPatho, technicianAssignmentsInPatho, reportsInPatho } from "./schema";

export const authUserUserPermissionsInPathoRelations = relations(authUserUserPermissionsInPatho, ({one}) => ({
	authUserInPatho: one(authUserInPatho, {
		fields: [authUserUserPermissionsInPatho.userId],
		references: [authUserInPatho.id]
	}),
	authPermissionInPatho: one(authPermissionInPatho, {
		fields: [authUserUserPermissionsInPatho.permissionId],
		references: [authPermissionInPatho.id]
	}),
}));

export const authUserInPathoRelations = relations(authUserInPatho, ({many}) => ({
	authUserUserPermissionsInPathos: many(authUserUserPermissionsInPatho),
	djangoAdminLogInPathos: many(djangoAdminLogInPatho),
	authUserGroupsInPathos: many(authUserGroupsInPatho),
	laboratoryStaffInPathos: many(laboratoryStaffInPatho),
}));

export const authPermissionInPathoRelations = relations(authPermissionInPatho, ({one, many}) => ({
	authUserUserPermissionsInPathos: many(authUserUserPermissionsInPatho),
	djangoContentTypeInPatho: one(djangoContentTypeInPatho, {
		fields: [authPermissionInPatho.contentTypeId],
		references: [djangoContentTypeInPatho.id]
	}),
	authGroupPermissionsInPathos: many(authGroupPermissionsInPatho),
}));

export const djangoAdminLogInPathoRelations = relations(djangoAdminLogInPatho, ({one}) => ({
	djangoContentTypeInPatho: one(djangoContentTypeInPatho, {
		fields: [djangoAdminLogInPatho.contentTypeId],
		references: [djangoContentTypeInPatho.id]
	}),
	authUserInPatho: one(authUserInPatho, {
		fields: [djangoAdminLogInPatho.userId],
		references: [authUserInPatho.id]
	}),
}));

export const djangoContentTypeInPathoRelations = relations(djangoContentTypeInPatho, ({many}) => ({
	djangoAdminLogInPathos: many(djangoAdminLogInPatho),
	authPermissionInPathos: many(authPermissionInPatho),
}));

export const authGroupPermissionsInPathoRelations = relations(authGroupPermissionsInPatho, ({one}) => ({
	authGroupInPatho: one(authGroupInPatho, {
		fields: [authGroupPermissionsInPatho.groupId],
		references: [authGroupInPatho.id]
	}),
	authPermissionInPatho: one(authPermissionInPatho, {
		fields: [authGroupPermissionsInPatho.permissionId],
		references: [authPermissionInPatho.id]
	}),
}));

export const authGroupInPathoRelations = relations(authGroupInPatho, ({many}) => ({
	authGroupPermissionsInPathos: many(authGroupPermissionsInPatho),
	authUserGroupsInPathos: many(authUserGroupsInPatho),
}));

export const authUserGroupsInPathoRelations = relations(authUserGroupsInPatho, ({one}) => ({
	authUserInPatho: one(authUserInPatho, {
		fields: [authUserGroupsInPatho.userId],
		references: [authUserInPatho.id]
	}),
	authGroupInPatho: one(authGroupInPatho, {
		fields: [authUserGroupsInPatho.groupId],
		references: [authGroupInPatho.id]
	}),
}));

export const testsInPathoRelations = relations(testsInPatho, ({one, many}) => ({
	testCategoriesInPatho: one(testCategoriesInPatho, {
		fields: [testsInPatho.categoryId],
		references: [testCategoriesInPatho.id]
	}),
	labTestOfferingsInPathos: many(labTestOfferingsInPatho),
}));

export const testCategoriesInPathoRelations = relations(testCategoriesInPatho, ({many}) => ({
	testsInPathos: many(testsInPatho),
}));

export const laboratoryStaffInPathoRelations = relations(laboratoryStaffInPatho, ({one, many}) => ({
	laboratoriesInPatho: one(laboratoriesInPatho, {
		fields: [laboratoryStaffInPatho.laboratoryId],
		references: [laboratoriesInPatho.id]
	}),
	authUserInPatho: one(authUserInPatho, {
		fields: [laboratoryStaffInPatho.userId],
		references: [authUserInPatho.id]
	}),
	samplesInPathos_collectedByStaffId: many(samplesInPatho, {
		relationName: "samplesInPatho_collectedByStaffId_laboratoryStaffInPatho_id"
	}),
	samplesInPathos_receivedByStaffId: many(samplesInPatho, {
		relationName: "samplesInPatho_receivedByStaffId_laboratoryStaffInPatho_id"
	}),
	technicianAssignmentsInPathos_assignmentByStaffId: many(technicianAssignmentsInPatho, {
		relationName: "technicianAssignmentsInPatho_assignmentByStaffId_laboratoryStaffInPatho_id"
	}),
	technicianAssignmentsInPathos_technicianStaffId: many(technicianAssignmentsInPatho, {
		relationName: "technicianAssignmentsInPatho_technicianStaffId_laboratoryStaffInPatho_id"
	}),
	reportsInPathos_reviewedByStaffId: many(reportsInPatho, {
		relationName: "reportsInPatho_reviewedByStaffId_laboratoryStaffInPatho_id"
	}),
	reportsInPathos_uploadedByStaffId: many(reportsInPatho, {
		relationName: "reportsInPatho_uploadedByStaffId_laboratoryStaffInPatho_id"
	}),
}));

export const laboratoriesInPathoRelations = relations(laboratoriesInPatho, ({many}) => ({
	laboratoryStaffInPathos: many(laboratoryStaffInPatho),
	labTestOfferingsInPathos: many(labTestOfferingsInPatho),
	appointmentSlotsInPathos: many(appointmentSlotsInPatho),
	bookingsInPathos: many(bookingsInPatho),
}));

export const patientAddressesInPathoRelations = relations(patientAddressesInPatho, ({one, many}) => ({
	patientInPatho: one(patientInPatho, {
		fields: [patientAddressesInPatho.patientId],
		references: [patientInPatho.id]
	}),
	bookingsInPathos: many(bookingsInPatho),
}));

export const patientInPathoRelations = relations(patientInPatho, ({many}) => ({
	patientAddressesInPathos: many(patientAddressesInPatho),
	bookingsInPathos: many(bookingsInPatho),
}));

export const labTestOfferingsInPathoRelations = relations(labTestOfferingsInPatho, ({one, many}) => ({
	laboratoriesInPatho: one(laboratoriesInPatho, {
		fields: [labTestOfferingsInPatho.laboratoryId],
		references: [laboratoriesInPatho.id]
	}),
	testsInPatho: one(testsInPatho, {
		fields: [labTestOfferingsInPatho.testId],
		references: [testsInPatho.id]
	}),
	bookingTestsInPathos: many(bookingTestsInPatho),
}));

export const samplesInPathoRelations = relations(samplesInPatho, ({one, many}) => ({
	bookingsInPatho: one(bookingsInPatho, {
		fields: [samplesInPatho.bookingId],
		references: [bookingsInPatho.id]
	}),
	laboratoryStaffInPatho_collectedByStaffId: one(laboratoryStaffInPatho, {
		fields: [samplesInPatho.collectedByStaffId],
		references: [laboratoryStaffInPatho.id],
		relationName: "samplesInPatho_collectedByStaffId_laboratoryStaffInPatho_id"
	}),
	laboratoryStaffInPatho_receivedByStaffId: one(laboratoryStaffInPatho, {
		fields: [samplesInPatho.receivedByStaffId],
		references: [laboratoryStaffInPatho.id],
		relationName: "samplesInPatho_receivedByStaffId_laboratoryStaffInPatho_id"
	}),
	sampleTestLinkInPathos: many(sampleTestLinkInPatho),
}));

export const bookingsInPathoRelations = relations(bookingsInPatho, ({one, many}) => ({
	samplesInPathos: many(samplesInPatho),
	appointmentSlotsInPatho: one(appointmentSlotsInPatho, {
		fields: [bookingsInPatho.appointmentSlotId],
		references: [appointmentSlotsInPatho.id]
	}),
	laboratoriesInPatho: one(laboratoriesInPatho, {
		fields: [bookingsInPatho.laboratoryId],
		references: [laboratoriesInPatho.id]
	}),
	patientInPatho: one(patientInPatho, {
		fields: [bookingsInPatho.patientId],
		references: [patientInPatho.id]
	}),
	patientAddressesInPatho: one(patientAddressesInPatho, {
		fields: [bookingsInPatho.patientAddressId],
		references: [patientAddressesInPatho.id]
	}),
	bookingTestsInPathos: many(bookingTestsInPatho),
	technicianAssignmentsInPathos: many(technicianAssignmentsInPatho),
	reportsInPathos: many(reportsInPatho),
}));

export const appointmentSlotsInPathoRelations = relations(appointmentSlotsInPatho, ({one, many}) => ({
	laboratoriesInPatho: one(laboratoriesInPatho, {
		fields: [appointmentSlotsInPatho.laboratoryId],
		references: [laboratoriesInPatho.id]
	}),
	bookingsInPathos: many(bookingsInPatho),
}));

export const bookingTestsInPathoRelations = relations(bookingTestsInPatho, ({one, many}) => ({
	bookingsInPatho: one(bookingsInPatho, {
		fields: [bookingTestsInPatho.bookingId],
		references: [bookingsInPatho.id]
	}),
	labTestOfferingsInPatho: one(labTestOfferingsInPatho, {
		fields: [bookingTestsInPatho.labTestOfferingId],
		references: [labTestOfferingsInPatho.id]
	}),
	sampleTestLinkInPathos: many(sampleTestLinkInPatho),
}));

export const sampleTestLinkInPathoRelations = relations(sampleTestLinkInPatho, ({one}) => ({
	bookingTestsInPatho: one(bookingTestsInPatho, {
		fields: [sampleTestLinkInPatho.bookingTestId],
		references: [bookingTestsInPatho.id]
	}),
	samplesInPatho: one(samplesInPatho, {
		fields: [sampleTestLinkInPatho.sampleId],
		references: [samplesInPatho.id]
	}),
}));

export const technicianAssignmentsInPathoRelations = relations(technicianAssignmentsInPatho, ({one}) => ({
	laboratoryStaffInPatho_assignmentByStaffId: one(laboratoryStaffInPatho, {
		fields: [technicianAssignmentsInPatho.assignmentByStaffId],
		references: [laboratoryStaffInPatho.id],
		relationName: "technicianAssignmentsInPatho_assignmentByStaffId_laboratoryStaffInPatho_id"
	}),
	bookingsInPatho: one(bookingsInPatho, {
		fields: [technicianAssignmentsInPatho.bookingId],
		references: [bookingsInPatho.id]
	}),
	laboratoryStaffInPatho_technicianStaffId: one(laboratoryStaffInPatho, {
		fields: [technicianAssignmentsInPatho.technicianStaffId],
		references: [laboratoryStaffInPatho.id],
		relationName: "technicianAssignmentsInPatho_technicianStaffId_laboratoryStaffInPatho_id"
	}),
}));

export const reportsInPathoRelations = relations(reportsInPatho, ({one}) => ({
	bookingsInPatho: one(bookingsInPatho, {
		fields: [reportsInPatho.bookingId],
		references: [bookingsInPatho.id]
	}),
	laboratoryStaffInPatho_reviewedByStaffId: one(laboratoryStaffInPatho, {
		fields: [reportsInPatho.reviewedByStaffId],
		references: [laboratoryStaffInPatho.id],
		relationName: "reportsInPatho_reviewedByStaffId_laboratoryStaffInPatho_id"
	}),
	laboratoryStaffInPatho_uploadedByStaffId: one(laboratoryStaffInPatho, {
		fields: [reportsInPatho.uploadedByStaffId],
		references: [laboratoryStaffInPatho.id],
		relationName: "reportsInPatho_uploadedByStaffId_laboratoryStaffInPatho_id"
	}),
}));