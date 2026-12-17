"""Describe Dependabot pull requests by what they update, once each."""
import unittest
from updates import MARKER, describe

PACKAGE = {'dependencies': {'marked': '^18.0.0'}, 'devDependencies': {'prettier': '^3.9.0'}}


def update(name, old, new, notes=''):
    return f'Updates `{name}` from {old} to {new}\n{notes}\n'


def dependabot(*updates):
    names = ', '.join(f'[{n}](https://github.com/example/{n})' for n, *_ in updates)
    return (f'Bumps the dependencies group with {len(updates)} updates: {names}.\n\n'
            + ''.join(update(*u) for u in updates)
            + '\nDependabot will resolve any conflicts with this PR as long as you don\'t alter it yourself.\n'
            '\n---\n\n<details>\n<summary>Dependabot commands and options</summary>\n</details>\n')


class DescribeTest(unittest.TestCase):
    def test_grouped_update_lists_each_package_and_drops_dependabots_footer(self):
        notes = '<li>Additional commits viewable in <a href="https://github.com/markedjs/marked/compare/v18.0.11...v18.4.1">compare view</a></li>'
        title, body = describe(dependabot(('marked', '18.0.11', '18.4.1', notes),
                                          ('prettier', '3.9.10', '3.9.11'),
                                          ('actions/checkout', '7.0.0', '7.0.1')), PACKAGE)
        self.assertEqual(title, 'chore(deps): update marked, prettier and actions/checkout')
        self.assertIn('| [marked](https://github.com/example/marked) | 18.0.11 → 18.4.1 | Minor | Site '
                      '| [Changes](https://github.com/markedjs/marked/compare/v18.0.11...v18.4.1) |', body)
        self.assertIn('| 3.9.10 → 3.9.11 | Patch | Tooling |', body)
        self.assertIn('| 7.0.0 → 7.0.1 | Patch | CI |', body)
        self.assertIn('<details><summary>marked 18.0.11 → 18.4.1</summary>', body)
        self.assertNotIn('Dependabot', body)

    def test_a_major_update_is_named_and_flagged(self):
        title, body = describe(dependabot(('marked', '18.4.1', '19.0.0')), PACKAGE)
        self.assertEqual(title, 'chore(deps): update marked to 19.0.0')
        self.assertTrue(body.startswith(f'{MARKER}\nIncludes a major update (marked)'))

    def test_more_than_three_packages_are_counted_in_the_title(self):
        title, _ = describe(dependabot(*[(n, '1.0.0', '1.0.1') for n in 'abcde']), {})
        self.assertEqual(title, 'chore(deps): update a, b and 3 more')

    def test_leaves_its_own_description_and_unrecognised_text_alone(self):
        _, body = describe(dependabot(('marked', '18.0.11', '18.4.1')), PACKAGE)
        self.assertIsNone(describe(body, PACKAGE))
        self.assertIsNone(describe('Something Dependabot has never written.', PACKAGE))


if __name__ == '__main__':
    unittest.main()
