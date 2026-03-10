import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Booking, BookingStatus } from './entities/booking.entity';
import { CreateBookingDto } from './dto/create-booking.dto';
import { Barber } from '../barbers/entities/barber.entity';
import { Service } from '../services/entities/service.entity';

@Injectable()
export class BookingService {
  constructor(
    @InjectRepository(Booking)
    private readonly bookingRepo: Repository<Booking>,
    @InjectRepository(Barber)
    private readonly barberRepo: Repository<Barber>,
    @InjectRepository(Service)
    private readonly serviceRepo: Repository<Service>,
  ) {}

  async create(dto: CreateBookingDto, clientId: string) {
    const barber = await this.barberRepo.findOneBy({ id: dto.barberId });
    if (!barber || !barber.isActive) {
      throw new BadRequestException('Barber is not available');
    }

    const service = await this.serviceRepo.findOneBy({ id: dto.serviceId });
    if (!service) throw new NotFoundException('Service not found');

    // Check for overlapping bookings
    const startTime = new Date(dto.scheduledAt);
    const endTime = new Date(startTime.getTime() + service.durationMinutes * 60000);

    const conflict = await this.bookingRepo.findOne({
      where: {
        barberId: dto.barberId,
        status: BookingStatus.CONFIRMED,
        scheduledAt: Between(startTime, endTime),
      },
    });

    if (conflict) {
      throw new BadRequestException('Time slot is already booked');
    }

    const booking = this.bookingRepo.create({
      ...dto,
      clientId,
      status: BookingStatus.CONFIRMED,
    });

    return this.bookingRepo.save(booking);
  }

  async findAll(query: any) {
    return this.bookingRepo.find({
      where: query,
      relations: ['barber', 'service', 'client'],
      order: { scheduledAt: 'DESC' },
    });
  }

  async updateStatus(id: string, status: BookingStatus) {
    const booking = await this.bookingRepo.findOneBy({ id });
    if (!booking) throw new NotFoundException('Booking not found');
    
    booking.status = status;
    return this.bookingRepo.save(booking);
  }
}