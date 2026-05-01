import { Hono } from 'hono';
import { RESIDENTS } from '../data/residents';
import { FLOOR } from '../data/floor';

export const residents = new Hono();

residents.get('/residents', (c) => c.json({ residents: RESIDENTS }));
residents.get('/floor', (c) => c.json({ floor: FLOOR }));
