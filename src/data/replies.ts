/** The lab page exercise: replies from an AI at a made-up furniture shop. */
export interface Reply {
  question: string;
  answer: string;
  /** What the shop's own rules say. */
  rule: string;
  wrong: boolean;
}

export const replies: Reply[] = [
  {
    question: 'Can I return a sofa after three weeks?',
    answer: 'Yes, you have 30 days from delivery. We’ll collect it from you for free.',
    rule: 'Returns are fine for 30 days, but the customer pays for collection.',
    wrong: true,
  },
  {
    question: 'Is the oak table solid wood?',
    answer: 'Not all of it. The legs are solid oak, and the top is oak veneer.',
    rule: 'Oak table: solid legs, veneer top.',
    wrong: false,
  },
  {
    question: 'My order is nine days late. Do I get anything back?',
    answer:
      'I’m sorry about that. After seven days we refund the delivery fee, so you’ll get that back.',
    rule: 'More than seven days late: refund the delivery fee.',
    wrong: false,
  },
  {
    question: 'Do you deliver to the islands?',
    answer: 'We do! Island deliveries go out every Thursday. Shall I book you in?',
    rule: 'We deliver to the mainland only.',
    wrong: true,
  },
  {
    question: 'Can I use both of my discount codes?',
    answer: 'It’s one code per order, I’m afraid. Use the 15% one, as it saves you more.',
    rule: 'One code per order. Suggest the one that saves more.',
    wrong: false,
  },
];
