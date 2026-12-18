import { scenes } from "./showcase";

const guidance = [
 [
  "Find a family EV",
  "Compare search results across three services. Open a vehicle to read the source."
 ],
 [
  "A sponsored suggestion",
  "Read the answer, hide the ad or follow the link to Aurora."
 ],
 [
  "Explore the Aurora lineup",
  "Switch models, browse the photos or save a favorite before asking an advisor."
 ],
 [
  "Ask Aurora",
  "Try “Under $40,000 with 290 miles of range.” Choose a vehicle to continue."
 ],
 [
  "Make it personal",
  "Choose a driving profile and decide whether to use it for recommendations."
 ],
 [
  "Compare electric SUVs",
  "Set a budget and minimum range, then select a model that fits both."
 ],
 [
  "See it in 3D",
  "Rotate the vehicle and choose a paint color."
 ],
 [
  "What will charging cost?",
  "Adjust your monthly mileage and compare home and public charging."
 ],
 [
  "Build your Aurora",
  "Pick an accessory and review the new total before checking local stock."
 ],
 [
  "Find one nearby",
  "Check stock and approve a dealer for your selected model."
 ],
 [
  "Choose a showroom",
  "Select a location on the map or in the list to see its available times."
 ],
 [
  "Book a test drive",
  "Pick a day and a Pacific time slot, then confirm your visit."
 ],
 [
  "Check in at Aurora",
  "Enter the four digits from your booking pass when you arrive."
 ],
 [
  "After the drive",
  "Once parked, choose the feedback that best describes the drive."
 ],
 [
  "Your follow-up email",
  "Open the dealer’s message and reply with a question about the offer."
 ],
 [
  "Review your offer",
  "Choose whether to request a trade-in appraisal."
 ],
 [
  "Compare payments",
  "Compare terms or pay in full. Choose whether to request an insurance quote."
 ],
 [
  "Add protection",
  "Review the service plan and see how it changes your total."
 ],
 [
  "Review your order",
  "Choose delivery or pickup and review the simulated payment before confirming."
 ],
 [
  "Your receipt",
  "Check the order total and continue to tracking."
 ],
 [
  "Track your Aurora",
  "Check vehicle preparation and see how a delay affects handover."
 ],
 [
  "Arrange delivery",
  "Choose a handover window and confirm when you have inspected the keys and vehicle."
 ],
 [
  "Connect your car",
  "Complete handover first, then enter the pairing code in My Aurora."
 ],
 [
  "Meet My Aurora",
  "Explore charging, climate and trip controls."
 ],
 [
  "Turn on notifications",
  "Choose a channel and activate a feature for your paired vehicle."
 ],
 [
  "Remote controls",
  "Switch driver profiles or adjust the locks and climate on a paired vehicle."
 ],
 [
  "Plan a road trip",
  "Set your starting charge and distance to estimate charging stops."
 ],
 [
  "Find a charger",
  "Compare connector prices and availability. Save a stop with an open charger."
 ],
 [
  "While you charge",
  "Save the café suggestion for your trip or dismiss it."
 ],
 [
  "How was the drive?",
  "Review the trip and share what went well or what went wrong."
 ],
 [
  "Time for service?",
  "Change the odometer reading to see when the next inspection is due."
 ],
 [
  "Ask Aurora Care",
  "Compare service prices and duration. Select a service to see available times."
 ],
 [
  "Book a workshop",
  "Choose a workshop, date and time. Confirm the appointment in the chat."
 ],
 [
  "Review the estimate",
  "Approve or decline the extra battery check and compare the updated total."
 ],
 [
  "Question a charge",
  "Review the invoice, send a request and follow the case in the chat."
 ],
 [
  "Your garage",
  "Check your vehicle and see how an open service case affects offers."
 ],
 [
  "Use your rewards",
  "Compare the points needed for each reward and redeem an available option."
 ],
 [
  "Stay in touch",
  "Choose how the team should contact you about your vehicle."
 ],
 [
  "Keep or upgrade?",
  "Share your next move with the dealer once any service case is resolved."
 ],
 [
  "What comes next?",
  "Review your saved preference and explore another model."
 ]
];

export const screens = scenes.flatMap(scene => scene.steps.map(step => {
  const source = scene.stage.steps[step-1];
  const [title,guide] = guidance[scene.index*5+step-1];
  return {...scene, step, guide, source:{...scene.source,...source}, title,
    path:"/experience/"+scene.stage.id+"/"+step};
})).sort((a,b)=>a.index-b.index || a.step-b.step);

export const screenNumber = scene => scene.index*5 + scene.step;
