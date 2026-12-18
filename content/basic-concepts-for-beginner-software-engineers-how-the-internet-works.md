---
title: "Basic Concepts for Beginner Software Engineers - How the Internet Works."
date: 2021-05-17
type: article
summary: "Basic software engineering concepts explained in a simple way, starting with how the internet works: networks, protocols, IP addresses and domain names."
tags: [beginners, internet, programming, protocols, software]
---

_Part of the **Basic Concepts for Beginner Software Engineers** series._

This is a series of basic concepts software developers should know. After many years of working as a software engineer, I have found that knowing these concepts can clear up a lot of difficulty in understanding more advanced concepts in programming.

My approach is to explain each concept in basic terms and with easily understood examples. This is mainly for people who are new to software engineering, hence the oversimplification of more advanced concepts, or for anyone who wants to understand more about certain concepts.

## The Internet

Before we can understand what the internet is, let us look at this scenario.

Imagine yourself on a desktop computer. You would be able to use the software on your computer to do things like create Word documents. Some years ago, before the internet, if you were creating the documents for yourself, you had no issues. But if they were for other people to view on their own computers, you had the following options to get them there.

- **Copy it onto a storage device**, e.g. a floppy disk (just showing my age) or a USB flash drive, and give it to someone to view on their computer. For multiple users, they would either have to take turns copying the document or each get a storage device with the same document. This was true even if all the desktops were in the same room.

- **Use a network.** As time went along, computers in the same area could be connected together to form a **network** using cables or a wireless router. Instead of copying the document to a storage device, there could be a shared folder where you drop the document and other computers on the network pick it up. Wow, what a vast improvement! But it only worked for computers within the network, and these networks were limited by distance.

- **Use the internet.** The epitome of all networks is the internet.

> **The internet is a GLOBAL NETWORK that connects all other networks. It is made up of over a billion computers, cables, WiFi towers, satellites and other infrastructure.**

Everything works together to take the simple idea of a network and make it global. On the global network, different software has been created that solves our document sharing problem for us. We can email the documents to users, or use a file sharing service like WeTransfer. These solutions remove the limitation of geography.

The concept of the internet brings up different questions.

## How do all the machines on the internet work together?

All the infrastructure and computers that make the internet work are made by different manufacturers. Windows desktops alone are made by HP, Dell and others, and routers by another set of makers. These are just part of the billions of devices that work together to make the internet function. How did all these manufacturers make their devices work together?

This brings us to the concept of protocols.

> **Protocols are agreements made by a set of bodies (made up of individuals and companies) around certain aspects of communication on the internet.**

These bodies include the Internet Engineering Task Force (IETF) and the World Wide Web Consortium (W3C).

There are protocols controlling every aspect of the internet. They allow seamless communication across different devices (computers, mobile phones, cars, ...) by different makers (HP, Apple, Tesla, ...).

When a device manufacturer wants to make a device to be used on the internet, the device must follow all the protocols agreed upon. Usually the device manufacturers are part of the groups that come up with these agreements.

Popular examples of protocols are:

- Transmission Control Protocol (TCP)
- File Transfer Protocol (FTP)
- Internet Protocol (IP)
- Simple Mail Transfer Protocol (SMTP)

Without device manufacturers sticking to the protocols, there would be no internet today.

## How do devices know how to find each other?

Devices on the internet are like post office mail boxes: each has an address. The protocol that controls the addresses of devices on the internet is the Internet Protocol (IP), and every device has an IP address.

The most widely used version of the Internet Protocol is version 4 (IPv4). Each device connected to the internet gets a unique, numerical address like `154.120.70.149`.

Whenever you send a message from one device to another on the internet, the message is passed along until it gets to the device with that IP address. Everything on the internet, including the websites we visit, lives at a location, usually a server, which has an IP address.

## What are domain names?

Domain names were introduced as addresses for devices on the internet that are easier to remember and use. Instead of `154.120.70.149`, you use `https://example.com`.

So how does the internet know which IP address to go to when you type in a domain name?

This is where the Domain Name System (DNS) comes in. DNS servers map domain names to IP addresses. A typical flow looks like this:

1. You enter `https://example.com` in the browser address bar.
2. If your browser cache has no entry for the domain, the browser asks a DNS server for it.
3. An IP address is returned to the browser, which caches it and then makes the request to that address.

This basic, simplified view of the internet gives you a simple picture of how things work, and it is something I wish I had when I started my software development journey.
