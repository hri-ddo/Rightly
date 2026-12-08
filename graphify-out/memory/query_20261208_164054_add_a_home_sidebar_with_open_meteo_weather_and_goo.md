---
type: "query"
date: "2026-12-08T16:40:54.557286+00:00"
question: "Add a home sidebar with Open-Meteo weather and Google Calendar work tracking"
contributor: "graphify"
source_nodes: ["WeatherService,HomeSidebar,GoogleCalendarService,HomeView"]
---

# Q: Add a home sidebar with Open-Meteo weather and Google Calendar work tracking

## Answer

The home page has a sidebar beside the news. Weather is a server proxy to Open-Meteo for Dhaka. Signed-in users see upcoming Rightly meetings. Google Calendar OAuth is implemented and stays off until GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are set.

## Source Nodes

- WeatherService,HomeSidebar,GoogleCalendarService,HomeView