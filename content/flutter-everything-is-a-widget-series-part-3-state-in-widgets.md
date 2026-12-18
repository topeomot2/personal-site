---
title: "Flutter: Everything is a Widget Series - Part 3: State in Widgets."
date: 2019-08-21
type: article
summary: "An introductory series to Flutter and some basic widgets. Part 3 explains state, and the difference between stateless and stateful widgets."
tags: [flutter, android, beginner, mobile, ios]
---

_Part 3 of the **Flutter: Everything is a Widget** series. One of the main themes that quickly jumps out at you while using Flutter is that everything is a widget. This series aims to help beginners understand this simple yet powerful concept and introduce them to the basic widgets in Flutter. To help on this journey, I built a Twitter mobile clone app using only the built-in widgets that come with Flutter. You can find the code at [github.com/topeomot2/twitter-ui-app](https://github.com/topeomot2/twitter-ui-app)._

Before going on to the different widgets, we need to look at the concept of **state**. This term is not unique to Flutter; it can be found in other frameworks too, the most well-known being React.

State generally means a set of properties that determine what "situation" or "condition" the application is in. One of the best analogies I have seen compares temperature to a state property that determines the condition of water. Increase the temperature to 100 °C and above and water becomes steam (gaseous state); below 0 °C, water becomes ice (solid state).

State exists at different levels of an application. State management is a major topic, and many articles can be found online. [This article](https://app.egghead.io/articles/what-is-state-why-do-i-need-to-manage-it) takes a more technical look at state.

For state at the widget level, Flutter gives us a `State` class. Here is how the comments in the Flutter source code describe it:

> State is information that (1) can be read synchronously when the widget is built and (2) might change during the lifetime of the widget.

Based on whether a widget has a `State` class attached to it or not, there are two basic widget types in Flutter: the **stateless widget** and the **stateful widget**.

## Stateless widget

From the Flutter source code:

> StatelessWidgets are for widgets that always build the same way given a particular configuration and ambient state.

Stateless widgets do not have a `State` class attached to them. Whatever configuration is passed in when the widget is created cannot be changed internally by the widget itself. Below is an example of a stateless widget.

```dart
class StatelessSample extends StatelessWidget {
  final int count;

  const StatelessSample({Key key, this.count}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Container(
      child: Text(
        count.toString(),
        style: TextStyle(
          color: Colors.white,
        ),
      ),
    );
  }
}
```

- Anything you want to come into the widget at creation must come in through the constructor, and it must be declared `final`. This means that if you pass in the same configuration, you will always get the same result from your widget.

- The widget creates its own UI by returning a widget from its `build` method.

- Nothing in the widget can change its UI directly after it has been created. Only a full recreation, with a different `count` passed in from outside, can change the value of `count` being displayed.

**For these reasons, stateless widgets are ideal for parts of the user interface used mainly to display information, and that information must be passed into the constructor.**

## Stateful widget

From the Flutter source code:

> A widget that has mutable state.

Let us look at a simple example.

```dart
class StatefulSample extends StatefulWidget {
  final int count;

  const StatefulSample({Key key, this.count}) : super(key: key);

  @override
  _StatefulSampleState createState() => _StatefulSampleState();
}

class _StatefulSampleState extends State<StatefulSample> {
  int count;

  @override
  void initState() {
    super.initState();
    count = widget.count;
  }

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Column(
        children: <Widget>[
          Container(
            child: Text(
              count.toString(),
              style: TextStyle(
                color: Colors.white,
              ),
            ),
          ),
          RaisedButton(
            child: Text('Increase Count'),
            onPressed: () {
              setState(() {
                count += 1;
              });
            },
          ),
        ],
      ),
    );
  }
}
```

Please note the following:

- There are two classes in a stateful widget: one that extends Flutter's built-in `StatefulWidget`, and another that extends the built-in `State` class. Every `StatefulWidget` must have a `State` class attached to it through the `createState` method.

- The actual UI of the stateful widget comes from the `State` object attached to it. You describe the UI by returning a widget from the `build` method of the state.

- The `State` class has a `setState` method which, in the words of the Flutter source code, will "notify the framework that the internal state of this object has changed". The framework then reruns the `build` method with the updated properties of the state. So even though the external `count` cannot be changed, since it is `final`, we can update the UI because we use an internal `count` variable on the `State` object and rebuild the UI by calling `setState()`.

- `initState` is a method called once when a `State` object is initialised. We set the initial value of our internal `count` variable there.

**These properties make stateful widgets ideal for container widgets that control the display of other widgets.**

> No matter which you use, the `build` method of a stateless or stateful widget is where you return what you want displayed. As we learnt in the last article, this can be simple built-in widgets or complex compositions.
