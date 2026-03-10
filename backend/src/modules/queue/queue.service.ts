import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QueueEntry, QueueStatus } from './entities/queue-entry.entity';
import { JoinQueueDto } from './dto/join-queue.dto';

@Injectable()
export class QueueService {
  constructor(
    @InjectRepository(QueueEntry)
    private readonly queueRepo: Repository<QueueEntry>,
  ) {}

  async join(dto: JoinQueueDto, clientId: string) {
    const activeEntry = await this.queueRepo.findOneBy({ 
      clientId, 
      status: QueueStatus.WAITING 
    });
    
    if (activeEntry) {
      throw new BadRequestException('You are already in the queue');
    }

    // Calculate position
    const currentCount = await this.queueRepo.countBy({ 
      status: QueueStatus.WAITING 
    });

    const entry = this.queueRepo.create({
      ...dto,
      clientId,
      position: currentCount + 1,
      estimatedWaitMinutes: (currentCount + 1) * 20, // Simple heuristic: 20 mins per person
      status: QueueStatus.WAITING,
    });

    return this.queueRepo.save(entry);
  }

  async getStatus() {
    return this.queueRepo.find({
      where: { status: QueueStatus.WAITING },
      relations: ['client', 'barber'],
      order: { position: 'ASC' },
    });
  }

  async advanceQueue(id: string, status: QueueStatus) {
    const entry = await this.queueRepo.findOneBy({ id });
    if (!entry) throw new BadRequestException('Queue entry not found');

    entry.status = status;
    await this.queueRepo.save(entry);

    // If completed or cancelled, shift everyone else up
    if (status !== QueueStatus.WAITING && status !== QueueStatus.IN_PROGRESS) {
      await this.queueRepo
        .createQueryBuilder()
        .update(QueueEntry)
        .set({ position: () => 'position - 1' })
        .where('status = :status AND position > :pos', { 
          status: QueueStatus.WAITING, 
          pos: entry.position 
        })
        .execute();
    }

    return entry;
  }
}