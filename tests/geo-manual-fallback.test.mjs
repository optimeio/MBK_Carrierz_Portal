import { expect } from 'chai';
import sinon from 'sinon';
import * as attendanceService from '../M-server/modules/attendance/attendance.service.js';
import * as attendanceRepository from '../M-server/modules/attendance/attendance.repository.js';
import * as cacheService from '../M-server/services/trainerScheduleCacheService.js';

describe('Manual Geo-Tag Verification Service', () => {
    let updateGeoStub;
    let cacheStub;

    beforeEach(() => {
        updateGeoStub = sinon.stub(attendanceRepository, 'updateGeoVerificationStatus');
        cacheStub = sinon.stub(cacheService, 'invalidateTrainerScheduleCaches');
    });

    afterEach(() => {
        sinon.restore();
    });

    const mockUser = { id: 'admin123', role: 'admin' };

    describe('verifyGeoVerification', () => {
        it('should successfully approve geo-tag manually', async () => {
            const mockAttendance = {
                _id: 'att123',
                trainerId: 'trainer123',
                scheduleId: 'sch123',
                checkOutVerificationStatus: 'VERIFIED',
                checkOutVerificationMode: 'MANUAL'
            };

            updateGeoStub.resolves(mockAttendance);
            cacheStub.resolves();

            const result = await attendanceService.verifyGeoVerification({
                attendanceId: 'att123',
                spocId: 'spoc456',
                user: mockUser
            });

            expect(result.success).to.be.true;
            expect(result.message).to.contain('approved manually');
            expect(updateGeoStub.calledOnce).to.be.true;
            expect(updateGeoStub.firstCall.args[0]).to.deep.include({
                attendanceId: 'att123',
                status: 'VERIFIED',
                mode: 'MANUAL',
                verifiedBy: 'spoc456'
            });
            expect(cacheStub.calledOnce).to.be.true;
        });

        it('should throw error if attendanceId is missing', async () => {
            try {
                await attendanceService.verifyGeoVerification({ user: mockUser });
                expect.fail('Should have thrown error');
            } catch (error) {
                expect(error.message).to.equal('Attendance ID is required.');
                expect(error.statusCode).to.equal(400);
            }
        });

        it('should throw error if user has no permission', async () => {
            const lowPrivUser = { id: 'user1', role: 'trainer' };
            try {
                await attendanceService.verifyGeoVerification({
                    attendanceId: 'att123',
                    user: lowPrivUser
                });
                expect.fail('Should have thrown error');
            } catch (error) {
                expect(error.statusCode).to.equal(403);
            }
        });
    });

    describe('rejectGeoVerification', () => {
        it('should successfully reject geo-tag manually', async () => {
            const mockAttendance = {
                _id: 'att123',
                trainerId: 'trainer123',
                scheduleId: 'sch123',
                checkOutVerificationStatus: 'REJECTED',
                checkOutVerificationMode: 'MANUAL'
            };

            updateGeoStub.resolves(mockAttendance);
            cacheStub.resolves();

            const result = await attendanceService.rejectGeoVerification({
                attendanceId: 'att123',
                spocId: 'spoc456',
                reason: 'Image not clear',
                user: mockUser
            });

            expect(result.success).to.be.true;
            expect(result.message).to.contain('rejected manually');
            expect(updateGeoStub.calledOnce).to.be.true;
            expect(updateGeoStub.firstCall.args[0]).to.deep.include({
                attendanceId: 'att123',
                status: 'REJECTED',
                mode: 'MANUAL',
                reason: 'Image not clear'
            });
        });

        it('should throw error if reason is missing for rejection', async () => {
            try {
                await attendanceService.rejectGeoVerification({
                    attendanceId: 'att123',
                    user: mockUser
                });
                expect.fail('Should have thrown error');
            } catch (error) {
                expect(error.message).to.equal('Rejection reason is required for manual rejection.');
                expect(error.statusCode).to.equal(400);
            }
        });
    });
});
