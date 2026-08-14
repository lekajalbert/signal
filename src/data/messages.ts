export interface Message {
  sender: 'client' | 'agent'
  text: string
  timestamp: string
}

export const messagesByConversation: Record<string, Message[]> = {
  'tobias-reiter': [
    { sender: 'client', text: 'Hey, my last two orders never arrived. This is the third time this month.', timestamp: 'Mon 09:14' },
    { sender: 'agent', text: "I'm so sorry to hear that, Tobias. Let me check your account right away.", timestamp: 'Mon 09:20' },
    { sender: 'client', text: "This is really frustrating, I've been a customer for 2 years.", timestamp: 'Mon 09:22' },
  ],
  'lena-vogt': [
    { sender: 'client', text: 'The jacket I ordered arrived with a stain on the sleeve.', timestamp: 'Tue 15:02' },
    { sender: 'agent', text: "Thanks for flagging this! We'll send a replacement free of charge.", timestamp: 'Tue 15:10' },
    { sender: 'client', text: "Ok, thank you. Still not sure I'll order again though.", timestamp: 'Tue 15:12' },
  ],
  'jonas-vogel': [
    { sender: 'client', text: 'Do you even read these messages? Third time asking about my refund.', timestamp: 'Wed 11:45' },
  ],
  'nina-fischer': [
    { sender: 'client', text: 'My first order took 3 weeks to arrive. Not a great first impression.', timestamp: 'Thu 08:30' },
    { sender: 'agent', text: "We're really sorry about the delay, Nina. Can we offer you 20% off your next order?", timestamp: 'Thu 09:05' },
  ],
  'david-kern': [
    { sender: 'client', text: 'Sizing on the last pair ran small, had to return them.', timestamp: 'Fri 13:20' },
    { sender: 'agent', text: "Thanks for the feedback! I've noted this on your profile for next time.", timestamp: 'Fri 13:40' },
  ],
  'marco-brunner': [
    { sender: 'client', text: "Is the subscription still active? Haven't gotten a delivery in a while.", timestamp: 'Sat 10:05' },
  ],
  'julia-steiner': [
    { sender: 'client', text: 'Loved the new collection, but prices have gotten steep lately.', timestamp: 'Sun 17:15' },
    { sender: 'agent', text: 'We hear you! As a VIP member you get early access to our next sale.', timestamp: 'Sun 17:30' },
    { sender: 'client', text: 'Good to know, thanks.', timestamp: 'Sun 17:32' },
  ],
  'anna-weiss': [
    { sender: 'client', text: 'Just wanted to say the shoes fit perfectly, thank you!', timestamp: 'Mon 12:00' },
    { sender: 'agent', text: 'So glad to hear it, Anna! Enjoy 🙂', timestamp: 'Mon 12:05' },
  ],
  'sophie-dubois': [
    { sender: 'client', text: 'Quick question about exchanging a size, but overall loving my order.', timestamp: 'Tue 09:40' },
    { sender: 'agent', text: "Of course! I've sent you a prepaid return label.", timestamp: 'Tue 09:50' },
    { sender: 'client', text: 'Perfect, thank you so much!', timestamp: 'Tue 09:52' },
  ],
}
